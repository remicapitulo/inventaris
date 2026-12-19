-- ============================================================================
-- SIMINSA - Migrasi Opsi A: Supabase Auth + Row Level Security (RLS) + Hardening
-- Jalankan script ini di Supabase Dashboard -> SQL Editor (aman dijalankan ulang)
-- ============================================================================

-- 1. Hubungkan tabel public.users_app dengan auth.users (non-destruktif)
ALTER TABLE public.users_app
  ADD COLUMN IF NOT EXISTS auth_user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE public.users_app
  ADD COLUMN IF NOT EXISTS email text UNIQUE;

-- Izinkan kolom password lama kosong agar pengguna baru tidak menyimpan password plaintext
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'users_app'
      AND column_name = 'password'
  ) THEN
    ALTER TABLE public.users_app ALTER COLUMN password DROP NOT NULL;
  END IF;
END $$;

-- 2. Helper function untuk cek role Administrator tanpa rekursi RLS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users_app
    WHERE auth_user_id = auth.uid()
      AND role = 'Administrator'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- 3. Aktifkan RLS di semua tabel utama SIMINSA + tabel lain di schema public
DO $$
DECLARE
  tbl text;
  known_tables text[] := ARRAY[
    'pengaturan',
    'stok_barang',
    'barang_masuk',
    'barang_keluar',
    'peminjaman_barang',
    'pengembalian_barang',
    'anggota',
    'kategori_barang',
    'users_app'
  ];
  rec record;
BEGIN
  -- Aktifkan RLS untuk seluruh base table di schema public (termasuk tabel ke-10 jika ada)
  FOR rec IN
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', rec.tablename);
    IF NOT (rec.tablename = ANY(known_tables)) THEN
      RAISE NOTICE 'RLS diaktifkan pada tabel tambahan public.% (tinjau policy jika masih dipakai).', rec.tablename;
    END IF;
  END LOOP;
END $$;

-- 4. Policy RLS untuk tabel inventaris & master data (hanya user yang login / authenticated)
DO $$
DECLARE
  tbl text;
  pol record;
  app_tables text[] := ARRAY[
    'stok_barang',
    'barang_masuk',
    'barang_keluar',
    'peminjaman_barang',
    'pengembalian_barang',
    'anggota',
    'kategori_barang'
  ];
BEGIN
  FOREACH tbl IN ARRAY app_tables LOOP
    IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = tbl) THEN
      -- Hapus policy lama jika ada agar tidak bentrok
      FOR pol IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'public' AND tablename = tbl
      LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', pol.policyname, tbl);
      END LOOP;

      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (true);',
        tbl || '_select_authenticated', tbl
      );
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK (true);',
        tbl || '_insert_authenticated', tbl
      );
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated USING (true) WITH CHECK (true);',
        tbl || '_update_authenticated', tbl
      );
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING (true);',
        tbl || '_delete_authenticated', tbl
      );
    END IF;
  END LOOP;
END $$;

-- 5. Policy RLS untuk tabel pengaturan (dibaca & diubah oleh user login; tambah/hapus khusus Admin)
DO $$
DECLARE
  pol record;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'pengaturan') THEN
    FOR pol IN
      SELECT policyname
      FROM pg_policies
      WHERE schemaname = 'public' AND tablename = 'pengaturan'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.pengaturan;', pol.policyname);
    END LOOP;

    CREATE POLICY pengaturan_select_authenticated
      ON public.pengaturan FOR SELECT TO authenticated USING (true);

    CREATE POLICY pengaturan_insert_admin
      ON public.pengaturan FOR INSERT TO authenticated WITH CHECK (public.is_admin());

    CREATE POLICY pengaturan_update_authenticated
      ON public.pengaturan FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

    CREATE POLICY pengaturan_delete_admin
      ON public.pengaturan FOR DELETE TO authenticated USING (public.is_admin());
  END IF;
END $$;

-- 6. Policy RLS untuk tabel users_app (profil sendiri atau Admin; kelola user khusus Admin)
DO $$
DECLARE
  pol record;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'users_app') THEN
    FOR pol IN
      SELECT policyname
      FROM pg_policies
      WHERE schemaname = 'public' AND tablename = 'users_app'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.users_app;', pol.policyname);
    END LOOP;

    CREATE POLICY users_app_select_self_or_admin
      ON public.users_app FOR SELECT TO authenticated
      USING (auth_user_id = auth.uid() OR public.is_admin());

    CREATE POLICY users_app_insert_admin
      ON public.users_app FOR INSERT TO authenticated
      WITH CHECK (public.is_admin());

    CREATE POLICY users_app_update_admin
      ON public.users_app FOR UPDATE TO authenticated
      USING (public.is_admin())
      WITH CHECK (public.is_admin());

    CREATE POLICY users_app_delete_admin
      ON public.users_app FOR DELETE TO authenticated
      USING (public.is_admin() AND auth_user_id IS DISTINCT FROM auth.uid());
  END IF;
END $$;

-- 7. Perbaiki warning "Function Search Path Mutable" pada public.update_updated_at_column
DO $$
DECLARE
  fn record;
BEGIN
  FOR fn IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = 'update_updated_at_column'
  LOOP
    EXECUTE format('ALTER FUNCTION %s SET search_path = public;', fn.sig);
  END LOOP;
END $$;

-- 8. Perbaiki warning "Public Bucket Allows Listing" pada storage bucket "logos"
-- Catatan: Gambar publik tetap tampil via URL langsung (/object/public/logos/...),
-- namun daftar seluruh isi folder tidak lagi terbuka ke publik.
DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND cmd = 'SELECT'
      AND (
        qual ILIKE '%logos%'
        OR policyname ILIKE '%logo%'
      )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects;', pol.policyname);
  END LOOP;
END $$;

DROP POLICY IF EXISTS logos_insert_authenticated ON storage.objects;
DROP POLICY IF EXISTS logos_update_authenticated ON storage.objects;
DROP POLICY IF EXISTS logos_delete_authenticated ON storage.objects;

CREATE POLICY logos_insert_authenticated
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'logos');

CREATE POLICY logos_update_authenticated
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'logos')
  WITH CHECK (bucket_id = 'logos');

CREATE POLICY logos_delete_authenticated
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'logos');

-- ============================================================================
-- 9. LANGKAH WAJIB SETELAH SQL INI BERHASIL:
-- Buat user pertama di Supabase Dashboard -> Authentication -> Users -> Add user
-- Lalu salin UUID user tersebut dan jalankan SALAH SATU query di bawah ini:
--
-- A) Jika baris 'admin' sudah ada di public.users_app:
-- UPDATE public.users_app
-- SET auth_user_id = 'GANTI_DENGAN_UUID_AUTH_USER',
--     email = 'email-admin@sekolah.sch.id',
--     role = 'Administrator'
-- WHERE username = 'admin';
--
-- B) Jika belum ada baris 'admin':
-- INSERT INTO public.users_app (auth_user_id, email, username, name, role)
-- VALUES ('GANTI_DENGAN_UUID_AUTH_USER', 'email-admin@sekolah.sch.id', 'admin', 'Administrator', 'Administrator');
--
-- C) Opsional (setelah semua akun berhasil login dengan Supabase Auth):
-- UPDATE public.users_app SET password = NULL;
-- ============================================================================
