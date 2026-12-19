import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Package } from 'lucide-react';
import { PageMeta } from '@/components/PageMeta';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useData, type StokBarangItem } from '@/contexts/DataContext';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabaseClient';
import StokBarangForm, { type StokBarangFormData } from '@/components/transaksi/StokBarangForm';
import StokBarangTable from '@/components/transaksi/StokBarangTable';
import { BarcodeScanButton } from '@/components/BarcodeScanner';

const StokBarang = () => {
  const { stokBarang, kategoriBarang, peminjamanBarang, refreshData, loading } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<StokBarangItem | null>(null);

  const filteredData = useMemo(() => {
    if (!stokBarang) return [];
    return stokBarang.filter((item) => {
      const nama_kategori = item.kategori_barang ? item.kategori_barang.nama_kategori : '';
      return (
        item.nama_barang.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.merk_produk.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.nomor_barang.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (nama_kategori && nama_kategori.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    });
  }, [stokBarang, searchTerm]);

  const getTanggalPinjamTerakhir = (nomorBarang: string) => {
    const pinjamanTerkait = peminjamanBarang
      .filter((p) => p.nomor_barang === nomorBarang && p.tanggal_peminjaman)
      .sort(
        (a, b) =>
          new Date(b.tanggal_peminjaman).getTime() - new Date(a.tanggal_peminjaman).getTime()
      );
    return pinjamanTerkait.length > 0
      ? new Date(pinjamanTerkait[0].tanggal_peminjaman).toLocaleDateString('id-ID')
      : '-';
  };

  const handleSubmit = async (formData: StokBarangFormData) => {
    const dataToSubmit = {
      nomor_barang: formData.nomor_barang,
      nama_barang: formData.nama_barang,
      merk_produk: formData.merk_produk,
      harga_barang: parseFloat(formData.harga_barang),
      tahun_pembelian: parseInt(formData.tahun_pembelian, 10),
      jumlah_seluruh: parseInt(formData.jumlah_seluruh, 10),
      jumlah_sisa: parseInt(formData.jumlah_sisa, 10),
      kategori_id: formData.kategori_id,
    };

    try {
      if (editingItem) {
        const { error } = await supabase
          .from('stok_barang')
          .update(dataToSubmit)
          .eq('id', editingItem.id);
        if (error) throw error;
        toast({
          title: 'Berhasil',
          description: 'Data stok barang berhasil diperbarui.',
        });
      } else {
        const { error } = await supabase.from('stok_barang').insert([dataToSubmit]);
        if (error) throw error;
        toast({
          title: 'Berhasil',
          description: 'Data stok barang berhasil ditambahkan.',
        });
      }
      await refreshData();
      setEditingItem(null);
      setIsDialogOpen(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Terjadi kesalahan.',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (item: StokBarangItem) => {
    setEditingItem(item);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from('stok_barang').delete().eq('id', id);
      if (error) throw error;
      toast({
        title: 'Berhasil',
        description: 'Data stok barang berhasil dihapus.',
      });
      await refreshData();
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Terjadi kesalahan.',
        variant: 'destructive',
      });
    }
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingItem(null);
  };

  return (
    <>
      <PageMeta
        title="Stok Barang - SIMINSA"
        description="Kelola data stok barang inventaris sekolah"
      />

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Stok Barang</h1>
          <p className="text-gray-600 mt-2">Kelola data stok barang inventaris sekolah</p>
        </motion.div>

        <Card className="card-shadow">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <CardTitle className="flex items-center space-x-2">
                <Package className="w-5 h-5 text-blue-600" />
                <span>Data Stok Barang</span>
              </CardTitle>

              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full sm:w-auto">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Cari barang..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-10 w-full sm:w-64"
                  />
                  <BarcodeScanButton
                    onScan={(code) => setSearchTerm(code)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2"
                    title="Scan Barcode untuk Pencarian"
                  />
                </div>

                <Button
                  className="btn-primary"
                  onClick={() => {
                    setEditingItem(null);
                    setIsDialogOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Barang
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="loading-spinner border-blue-200 border-t-blue-600"></div>
              </div>
            ) : (
              <StokBarangTable
                data={filteredData}
                onEdit={handleEdit}
                onDelete={(id) => void handleDelete(id)}
                kategoriBarang={kategoriBarang}
                getTanggalPinjamTerakhir={getTanggalPinjamTerakhir}
              />
            )}
          </CardContent>
        </Card>
        <StokBarangForm
          isOpen={isDialogOpen}
          onClose={handleDialogClose}
          onSubmit={handleSubmit}
          editingItem={editingItem}
          kategoriOptions={kategoriBarang}
        />
      </div>
    </>
  );
};

export default StokBarang;
