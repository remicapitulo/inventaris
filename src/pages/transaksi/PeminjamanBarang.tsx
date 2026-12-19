import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, BookOpenCheck } from 'lucide-react';
import { PageMeta } from '@/components/PageMeta';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { useData, type PeminjamanItem, type StokBarangItem } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabaseClient';
import PeminjamanBarangForm, {
  type PeminjamanFormData,
} from '@/components/transaksi/peminjaman-barang/PeminjamanBarangForm';
import PeminjamanBarangTable from '@/components/transaksi/peminjaman-barang/PeminjamanBarangTable';
import { BarcodeScanButton } from '@/components/BarcodeScanner';

const PeminjamanBarang = () => {
  const { peminjamanBarang, stokBarang, anggota, kategoriBarang, refreshData } = useData();
  const { currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PeminjamanItem | null>(null);

  const filteredData = peminjamanBarang.filter((item) => {
    const nama_peminjam = item.anggota ? item.anggota.nama : '';
    const nama_kategori = item.kategori_barang ? item.kategori_barang.nama_kategori : '';
    return (
      item.nama_barang.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.nomor_barang.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (nama_peminjam && nama_peminjam.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (nama_kategori && nama_kategori.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  useEffect(() => {
    if (!isDialogOpen) {
      setEditingItem(null);
    }
  }, [isDialogOpen]);

  const handleSubmit = async (
    formData: PeminjamanFormData,
    foundStokItem: StokBarangItem | null
  ) => {
    const jumlahPinjam = parseInt(formData.jumlah_barang, 10);

    const dataToSubmit = {
      anggota_id: formData.anggota_id,
      nomor_barang: formData.nomor_barang,
      nama_barang: formData.nama_barang,
      merk_produk: formData.merk_produk,
      harga_barang: parseFloat(formData.harga_barang),
      tahun_pembelian: parseInt(formData.tahun_pembelian, 10),
      jumlah_barang: jumlahPinjam,
      alasan_keterangan: formData.alasan_keterangan,
      tanggal_peminjaman: formData.tanggal_peminjaman,
      kategori_id: formData.kategori_id,
      dikembalikan: formData.dikembalikan,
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
        const originalItem = peminjamanBarang.find((p) => p.id === editingItem.id);
        const diffJumlah = jumlahPinjam - parseInt(String(originalItem?.jumlah_barang ?? 0), 10);

        const currentStok = stokBarang.find((s) => s.id === editingItem.stok_barang_id);
        if (currentStok && parseInt(String(currentStok.jumlah_sisa), 10) - diffJumlah < 0) {
          toast({
            title: 'Error',
            description: `Perubahan jumlah pinjam menyebabkan stok minus. Sisa stok: ${currentStok.jumlah_sisa}, perubahan: ${diffJumlah}.`,
            variant: 'destructive',
          });
          return;
        }

        const { error } = await supabase
          .from('peminjaman_barang')
          .update(dataToSubmit)
          .eq('id', editingItem.id);
        if (error) throw error;

        if (currentStok) {
          const { error: stokUpdateError } = await supabase
            .from('stok_barang')
            .update({
              jumlah_sisa: parseInt(String(currentStok.jumlah_sisa), 10) - diffJumlah,
            })
            .eq('id', currentStok.id);
          if (stokUpdateError) throw stokUpdateError;
        }
        toast({ title: 'Berhasil', description: 'Data peminjaman berhasil diperbarui.' });
      } else {
        if (!foundStokItem) throw new Error('Stok barang tidak ditemukan untuk peminjaman baru');

        if (jumlahPinjam > parseInt(String(foundStokItem.jumlah_sisa), 10)) {
          toast({
            title: 'Error',
            description: `Jumlah pinjam (${jumlahPinjam}) melebihi sisa stok (${foundStokItem.jumlah_sisa}).`,
            variant: 'destructive',
          });
          return;
        }

        const { error: pinjamError } = await supabase
          .from('peminjaman_barang')
          .insert([dataToSubmit]);
        if (pinjamError) throw pinjamError;

        const { error: stokUpdateError } = await supabase
          .from('stok_barang')
          .update({
            jumlah_sisa: parseInt(String(foundStokItem.jumlah_sisa), 10) - jumlahPinjam,
          })
          .eq('id', foundStokItem.id);
        if (stokUpdateError) throw stokUpdateError;

        toast({
          title: 'Berhasil',
          description: 'Data peminjaman berhasil ditambahkan dan stok diperbarui.',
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

  const handleEdit = (item: PeminjamanItem) => {
    setEditingItem(item);
    setIsDialogOpen(true);
  };

  const handleDelete = async (itemPinjam: PeminjamanItem) => {
    if (itemPinjam.dikembalikan) {
      toast({
        title: 'Info',
        description: 'Tidak dapat menghapus peminjaman yang sudah dikembalikan.',
        variant: 'default',
      });
      return;
    }
    try {
      const { error } = await supabase.from('peminjaman_barang').delete().eq('id', itemPinjam.id);
      if (error) throw error;

      const stokItem = stokBarang.find((s) => s.id === itemPinjam.stok_barang_id);
      if (stokItem) {
        const { error: stokError } = await supabase
          .from('stok_barang')
          .update({
            jumlah_sisa:
              parseInt(String(stokItem.jumlah_sisa), 10) +
              parseInt(String(itemPinjam.jumlah_barang), 10),
          })
          .eq('id', stokItem.id);
        if (stokError) throw stokError;
      }

      toast({
        title: 'Berhasil',
        description: 'Data peminjaman berhasil dihapus dan stok dikembalikan.',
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
        title="Peminjaman Barang - SIMINSA"
        description="Kelola data peminjaman barang inventaris sekolah"
      />

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Peminjaman Barang</h1>
          <p className="text-gray-600 mt-2">Kelola data peminjaman barang inventaris sekolah</p>
        </motion.div>

        <Card className="card-shadow">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <CardTitle className="flex items-center space-x-2">
                <BookOpenCheck className="w-5 h-5 text-blue-600" />
                <span>Data Peminjaman Barang</span>
              </CardTitle>

              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full sm:w-auto">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Cari peminjaman..."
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
                      Tambah Peminjaman
                    </Button>
                  </DialogTrigger>
                  <PeminjamanBarangForm
                    onSubmit={handleSubmit}
                    editingItem={editingItem}
                    stokBarang={stokBarang}
                    anggota={anggota}
                    kategoriBarang={kategoriBarang}
                    onClose={() => setIsDialogOpen(false)}
                    peminjamanBarang={peminjamanBarang}
                  />
                </Dialog>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <PeminjamanBarangTable
              data={filteredData}
              anggota={anggota}
              kategoriBarang={kategoriBarang}
              onEdit={handleEdit}
              onDelete={(item) => void handleDelete(item)}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default PeminjamanBarang;
