import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { supabase } from '@/lib/supabaseClient';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
    const [settings, setSettings] = useState(null);
    const [stokBarang, setStokBarang] = useState([]);
    const [barangMasuk, setBarangMasuk] = useState([]);
    const [barangKeluar, setBarangKeluar] = useState([]);
    const [peminjamanBarang, setPeminjamanBarang] = useState([]);
    const [pengembalianBarang, setPengembalianBarang] = useState([]);
    const [anggota, setAnggota] = useState([]);
    const [kategoriBarang, setKategoriBarang] = useState([]);
    const [pengguna, setPengguna] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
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
                supabase.from('pengaturan').select('*').limit(1).single(),
                supabase.from('stok_barang').select('*, kategori_barang!inner!kategori_id(nama_kategori)'),
                supabase.from('barang_masuk').select('*, kategori_barang!inner!kategori_id(nama_kategori)'),
                supabase.from('barang_keluar').select('*, kategori_barang!inner!kategori_id(nama_kategori)'),
                supabase.from('peminjaman_barang').select('*, kategori_barang!inner!kategori_id(nama_kategori), anggota!inner!anggota_id(nama)'),
                supabase.from('pengembalian_barang').select('*, kategori_barang!inner!kategori_id(nama_kategori), anggota!inner!anggota_id(nama)'),
                supabase.from('anggota').select('*'),
                supabase.from('kategori_barang').select('*'),
                supabase.from('users_app').select('*'),
            ]);

            if (settingsRes.data) setSettings(settingsRes.data);
            if (stokRes.data) setStokBarang(stokRes.data);
            if (masukRes.data) setBarangMasuk(masukRes.data);
            if (keluarRes.data) setBarangKeluar(keluarRes.data);
            if (pinjamRes.data) setPeminjamanBarang(pinjamRes.data);
            if (kembaliRes.data) setPengembalianBarang(kembaliRes.data);
            if (anggotaRes.data) setAnggota(anggotaRes.data);
            if (kategoriRes.data) setKategoriBarang(kategoriRes.data);
            if (penggunaRes.data) setPengguna(penggunaRes.data);

        } catch (error) {
            console.error("Gagal memuat data:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const updateSettings = async (newSettings, logoFile) => {
        let updatedLogoUrl = newSettings.logo_url;

        if (logoFile) {
            const fileName = `${Date.now()}_${logoFile.name}`;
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
                logo_url: updatedLogoUrl
            })
            .eq('id', newSettings.id)
            .select()
            .single();

        if (updateError) {
            throw new Error(updateError.message);
        }

        setSettings(updatedData);
        return updatedData;
    };

    const value = {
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

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => useContext(DataContext);