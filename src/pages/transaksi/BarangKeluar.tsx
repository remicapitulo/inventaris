import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, TrendingDown } from 'lucide-react';
import { PageMeta } from '@/components/PageMeta';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { useData, type BarangKeluarItem, type StokBarangItem } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabaseClient';
import BarangKeluarForm, {
  type BarangKeluarFormData,
} from '@/components/transaksi/barang-keluar/BarangKeluarForm';
import BarangKeluarTable from '@/components/transaksi/barang-keluar/BarangKeluarTable';
import { BarcodeScanButton } from '@/components/BarcodeScanner';

const BarangKeluar = () => {
  const { barangKeluar, stokBarang, kategoriBarang, refreshData } = useData();
  const { currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BarangKeluarItem | null>(null);

  const filteredData = barangKeluar.filter((item) => {
    const nama_kategori = item.kategori_barang ? item.kategori_barang.nama_kategori : '';
    return (
      item.nama_barang.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.merk_produk.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.nomor_barang.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (nama_kategori && nama_kategori.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  useEffect(() => {
    if (!isDialogOpen) {
      setEditingItem(null);
    }
  }, [isDialogOpen]);

  const handleSubmit = async (
    formData: BarangKeluarFormData,
    foundStokItem: StokBarangItem | null
  ) => {
    const jumlahKeluar = parseInt(formData.jumlah_barang, 10);
    const dataToSubmit = {
      nomor_barang: formData.nomor_barang,
      nama_barang: formData.nama_barang,
      merk_produk: formData.merk_produk,
      harga_barang: parseFloat(formData.harga_barang),
      tahun_pembelian: parseInt(formData.tahun_pembelian, 10),
      tahun_kerusakan: formData.tahun_kerusakan ? parseInt(formData.tahun_kerusakan, 10) : null,
      jumlah_barang: jumlahKeluar,
      alasan_keterangan: formData.alasan_keterangan,
      kategori_id: formData.kategori_id,
      tanggal_keluar: formData.tanggal_keluar,
      stok_barang_id: foundStokItem
        ? foundStokItem.id
        : editingItem
          ? editingItem.stok_barang_id
          : null,
      user_id: currentUser?.id ?? null,
      nama_pengguna: currentUser?.name ?? '',
    };

    try {
      if (editingItem) {
        const originalItem = barangKeluar.find((bk) => bk.id === editingItem.id);
        const diffJumlah = jumlahKeluar - parseInt(String(originalItem?.jumlah_barang ?? 0), 10);

        if (foundStokItem) {
          if (parseInt(String(foundStokItem.jumlah_sisa), 10) - diffJumlah < 0) {
            toast({
              title: 'Error',
              description: `Perubahan jumlah keluar menyebabkan stok minus. Sisa stok: ${foundStokItem.jumlah_sisa}, perubahan: ${diffJumlah}.`,
              variant: 'destructive',
            });
            return;
          }
        }

        const { error } = await supabase
          .from('barang_keluar')
          .update(dataToSubmit)
          .eq('id', editingItem.id);
        if (error) throw error;

        if (foundStokItem) {
          const { error: stokUpdateError } = await supabase
            .from('stok_barang')
            .update({
              jumlah_sisa: parseInt(String(foundStokItem.jumlah_sisa), 10) - diffJumlah,
            })
            .eq('id', foundStokItem.id);
          if (stokUpdateError) throw stokUpdateError;
        }
        toast({
          title: 'Berhasil',
          description: 'Data barang keluar berhasil diperbarui.',
        });
      } else {
        if (!foundStokItem) throw new Error('Stok barang tidak ditemukan untuk barang baru');

        if (jumlahKeluar > parseInt(String(foundStokItem.jumlah_sisa), 10)) {
          toast({
            title: 'Error',
            description: `Jumlah keluar (${jumlahKeluar}) melebihi sisa stok (${foundStokItem.jumlah_sisa}).`,
            variant: 'destructive',
          });
          return;
        }

        const { error: keluarError } = await supabase.from('barang_keluar').insert([dataToSubmit]);
        if (keluarError) throw keluarError;

        const { error: stokUpdateError } = await supabase
          .from('stok_barang')
          .update({
            jumlah_sisa: parseInt(String(foundStokItem.jumlah_sisa), 10) - jumlahKeluar,
          })
          .eq('id', foundStokItem.id);
        if (stokUpdateError) throw stokUpdateError;

        toast({
          title: 'Berhasil',
          description: 'Data barang keluar berhasil ditambahkan dan stok diperbarui.',
        });
      }

      await refreshData();
      setIsDialogOpen(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Terjadi kesalahan.',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (item: BarangKeluarItem) => {
    setEditingItem(item);
    setIsDialogOpen(true);
  };

  const handleDelete = async (itemKeluar: BarangKeluarItem) => {
    try {
      const { error } = await supabase.from('barang_keluar').delete().eq('id', itemKeluar.id);
      if (error) throw error;

      const stokItem = stokBarang.find((s) => s.id === itemKeluar.stok_barang_id);
      if (stokItem) {
        const { error: stokError } = await supabase
          .from('stok_barang')
          .update({
            jumlah_sisa:
              parseInt(String(stokItem.jumlah_sisa), 10) +
              parseInt(String(itemKeluar.jumlah_barang), 10),
          })
          .eq('id', stokItem.id);
        if (stokError) throw stokError;
      }

      toast({
        title: 'Berhasil',
        description: 'Data barang keluar berhasil dihapus dan stok dikembalikan.',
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

  return (
    <>
      <PageMeta
        title="Barang Keluar - SIMINSA"
        description="Kelola data barang keluar inventaris sekolah"
      />

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Barang Keluar</h1>
          <p className="text-gray-600 mt-2">Kelola data barang keluar inventaris sekolah</p>
        </motion.div>

        <Card className="card-shadow">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <CardTitle className="flex items-center space-x-2">
                <TrendingDown className="w-5 h-5 text-red-600" />
                <span>Data Barang Keluar</span>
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

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="btn-primary">
                      <Plus className="w-4 h-4 mr-2" />
                      Tambah Barang Keluar
                    </Button>
                  </DialogTrigger>
                  <BarangKeluarForm
                    onSubmit={handleSubmit}
                    editingItem={editingItem}
                    stokBarang={stokBarang}
                    kategoriBarang={kategoriBarang}
                    onClose={() => setIsDialogOpen(false)}
                    barangKeluar={barangKeluar}
                  />
                </Dialog>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <BarangKeluarTable
              data={filteredData}
              onEdit={handleEdit}
              onDelete={(item) => void handleDelete(item)}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default BarangKeluar;
