import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/use-toast';
import type { SchoolSettings } from '@/lib/reportUtils';

export interface KategoriItem {
  id: string;
  nama_kategori: string;
  deskripsi?: string | null;
}

export interface AnggotaItem {
  id: string;
  nama: string;
  nip?: string | null;
  jabatan: string;
  departemen?: string | null;
  telepon?: string | null;
  email?: string | null;
  alamat?: string | null;
}

export interface PenggunaItem {
  id: string;
  name: string;
  username: string;
  email?: string | null;
  auth_user_id?: string | null;
  role: string;
  created_at?: string;
}

export interface StokBarangItem {
  id: string;
  nomor_barang: string;
  nama_barang: string;
  merk_produk: string;
  harga_barang: number | string;
  tahun_pembelian: number | string;
  jumlah_seluruh: number | string;
  jumlah_sisa: number | string;
  kategori_id: string;
  created_at?: string;
  kategori_barang?: { nama_kategori: string } | null;
}

export interface BarangMasukItem {
  id: string;
  nomor_barang: string;
  nama_barang: string;
  merk_produk: string;
  harga_barang: number | string;
  tahun_pembelian: number | string;
  jumlah_barang: number | string;
  kategori_id: string;
  tanggal_masuk: string;
  keterangan?: string | null;
  user_id?: string | null;
  nama_pengguna?: string | null;
  kategori_barang?: { nama_kategori: string } | null;
}

export interface BarangKeluarItem {
  id: string;
  stok_barang_id?: string | null;
  nomor_barang: string;
  nama_barang: string;
  merk_produk: string;
  harga_barang: number | string;
  tahun_pembelian: number | string;
  tahun_kerusakan?: number | string | null;
  jumlah_barang: number | string;
  alasan_keterangan: string;
  kategori_id: string;
  tanggal_keluar: string;
  user_id?: string | null;
  nama_pengguna?: string | null;
  kategori_barang?: { nama_kategori: string } | null;
}

export interface PeminjamanItem {
  id: string;
  anggota_id: string;
  stok_barang_id?: string | null;
  nomor_barang: string;
  nama_barang: string;
  merk_produk: string;
  harga_barang: number | string;
  tahun_pembelian: number | string;
  jumlah_barang: number | string;
  alasan_keterangan: string;
  tanggal_peminjaman: string;
  kategori_id: string;
  dikembalikan: boolean;
  user_id?: string | null;
  nama_pengguna?: string | null;
  kategori_barang?: { nama_kategori: string } | null;
  anggota?: { nama: string } | null;
}

export interface PengembalianItem {
  id: string;
  peminjaman_id?: string | null;
  anggota_id: string;
  stok_barang_id?: string | null;
  nomor_barang: string;
  nama_barang: string;
  merk_produk: string;
  harga_barang: number | string;
  tahun_pembelian: number | string;
  jumlah_barang: number | string;
  alasan_keterangan: string;
  tanggal_peminjaman: string;
  tanggal_pengembalian: string;
  kategori_id: string;
  user_id?: string | null;
  nama_pengguna?: string | null;
  kategori_barang?: { nama_kategori: string } | null;
  anggota?: { nama: string } | null;
}

interface DataContextType {
  settings: SchoolSettings | null;
  updateSettings: (newSettings: SchoolSettings, logoFile?: File | null) => Promise<SchoolSettings>;
  stokBarang: StokBarangItem[];
  barangMasuk: BarangMasukItem[];
  barangKeluar: BarangKeluarItem[];
  peminjamanBarang: PeminjamanItem[];
  pengembalianBarang: PengembalianItem[];
  anggota: AnggotaItem[];
  kategoriBarang: KategoriItem[];
  pengguna: PenggunaItem[];
  loading: boolean;
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

function isMissingColumnError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const msg = (error.message || '').toLowerCase();
  return error.code === '42703' || error.code === 'PGRST204' || msg.includes('column');
}

function isRlsOrPermissionError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const msg = (error.message || '').toLowerCase();
  return (
    error.code === '42501' ||
    msg.includes('row-level security') ||
    msg.includes('permission denied')
  );
}

export const DataProvider = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  const [settings, setSettings] = useState<SchoolSettings | null>(null);
  const [stokBarang, setStokBarang] = useState<StokBarangItem[]>([]);
  const [barangMasuk, setBarangMasuk] = useState<BarangMasukItem[]>([]);
  const [barangKeluar, setBarangKeluar] = useState<BarangKeluarItem[]>([]);
  const [peminjamanBarang, setPeminjamanBarang] = useState<PeminjamanItem[]>([]);
  const [pengembalianBarang, setPengembalianBarang] = useState<PengembalianItem[]>([]);
  const [anggota, setAnggota] = useState<AnggotaItem[]>([]);
  const [kategoriBarang, setKategoriBarang] = useState<KategoriItem[]>([]);
  const [pengguna, setPengguna] = useState<PenggunaItem[]>([]);
  const [loading, setLoading] = useState(false);

  const clearData = useCallback(() => {
    setSettings(null);
    setStokBarang([]);
    setBarangMasuk([]);
    setBarangKeluar([]);
    setPeminjamanBarang([]);
    setPengembalianBarang([]);
    setAnggota([]);
    setKategoriBarang([]);
    setPengguna([]);
  }, []);

  const fetchData = useCallback(async () => {
    if (!isAuthenticated) {
      clearData();
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [
        settingsRes,
        stokRes,
        masukRes,
        keluarRes,
        pinjamRes,
        kembaliRes,
        anggotaRes,
        kategoriRes,
        penggunaRes,
      ] = await Promise.all([
        supabase.from('pengaturan').select('*').limit(1).maybeSingle(),
        supabase.from('stok_barang').select('*, kategori_barang!kategori_id!inner(nama_kategori)'),
        supabase.from('barang_masuk').select('*, kategori_barang!kategori_id!inner(nama_kategori)'),
        supabase.from('barang_keluar').select('*, kategori_barang!kategori_id!inner(nama_kategori)'),
        supabase
          .from('peminjaman_barang')
          .select('*, kategori_barang!kategori_id!inner(nama_kategori), anggota!anggota_id!inner(nama)'),
        supabase
          .from('pengembalian_barang')
          .select('*, kategori_barang!kategori_id!inner(nama_kategori), anggota!anggota_id!inner(nama)'),
        supabase.from('anggota').select('*'),
        supabase.from('kategori_barang').select('*'),
        supabase.from('users_app').select('id, username, name, role, email, auth_user_id, created_at'),
      ]);

      let penggunaData: PenggunaItem[] = (penggunaRes.data as PenggunaItem[] | null) ?? [];
      if (penggunaRes.error && isMissingColumnError(penggunaRes.error)) {
        const legacyUsers = await supabase
          .from('users_app')
          .select('id, username, name, role, created_at');
        if (legacyUsers.data) {
          penggunaData = legacyUsers.data as PenggunaItem[];
        }
      }

      const anyRlsError = [
        settingsRes.error,
        stokRes.error,
        masukRes.error,
        keluarRes.error,
        pinjamRes.error,
        kembaliRes.error,
        anggotaRes.error,
        kategoriRes.error,
      ].find((err) => isRlsOrPermissionError(err));

      if (anyRlsError) {
        toast({
          title: 'Akses Data Ditolak',
          description:
            'Pastikan SQL migrasi RLS sudah dijalankan dan akun Anda sudah ditautkan di tabel users_app.',
          variant: 'destructive',
        });
      }

      setSettings((settingsRes.data as SchoolSettings | null) ?? null);
      setStokBarang((stokRes.data as StokBarangItem[] | null) ?? []);
      setBarangMasuk((masukRes.data as BarangMasukItem[] | null) ?? []);
      setBarangKeluar((keluarRes.data as BarangKeluarItem[] | null) ?? []);
      setPeminjamanBarang((pinjamRes.data as PeminjamanItem[] | null) ?? []);
      setPengembalianBarang((kembaliRes.data as PengembalianItem[] | null) ?? []);
      setAnggota((anggotaRes.data as AnggotaItem[] | null) ?? []);
      setKategoriBarang((kategoriRes.data as KategoriItem[] | null) ?? []);
      setPengguna(penggunaData);
    } catch (error) {
      console.error('Gagal memuat data:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, clearData]);

  useEffect(() => {
    if (!isAuthenticated) {
      clearData();
      setLoading(false);
      return;
    }
    void fetchData();
  }, [isAuthenticated, fetchData, clearData]);

  const updateSettings = async (
    newSettings: SchoolSettings,
    logoFile?: File | null
  ): Promise<SchoolSettings> => {
    let updatedLogoUrl = newSettings.logo_url;

    if (logoFile) {
      const safeName = logoFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const fileName = `${Date.now()}_${safeName}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('logos')
        .upload(`public/${fileName}`, logoFile, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data: urlData } = supabase.storage.from('logos').getPublicUrl(uploadData.path);
      updatedLogoUrl = urlData.publicUrl;
    }

    const { data: updatedData, error: updateError } = await supabase
      .from('pengaturan')
      .update({
        nama_sekolah: newSettings.nama_sekolah,
        alamat_sekolah: newSettings.alamat_sekolah,
        logo_url: updatedLogoUrl,
      })
      .eq('id', newSettings.id)
      .select()
      .single();

    if (updateError) {
      throw new Error(updateError.message);
    }

    setSettings(updatedData as SchoolSettings);
    return updatedData as SchoolSettings;
  };

  const value: DataContextType = {
    settings,
    updateSettings,
    stokBarang,
    barangMasuk,
    barangKeluar,
    peminjamanBarang,
    pengembalianBarang,
    anggota,
    kategoriBarang,
    pengguna,
    loading,
    refreshData: fetchData,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
