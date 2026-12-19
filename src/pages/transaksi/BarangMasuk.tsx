import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, TrendingUp } from 'lucide-react';
import { PageMeta } from '@/components/PageMeta';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { useData, type BarangMasukItem } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabaseClient';
import BarangMasukForm, {
  type BarangMasukFormData,
} from '@/components/transaksi/barang-masuk/BarangMasukForm';
import BarangMasukTable from '@/components/transaksi/barang-masuk/BarangMasukTable';
import { BarcodeScanButton } from '@/components/BarcodeScanner';

const BarangMasuk = () => {
  const { barangMasuk, stokBarang, kategoriBarang, refreshData } = useData();
  const { currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BarangMasukItem | null>(null);

  const filteredData = barangMasuk.filter((item) => {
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

  const handleSubmit = async (formData: BarangMasukFormData) => {
    const jumlahMasuk = parseInt(formData.jumlah_barang, 10);
    const dataToSubmit = {
      nomor_barang: formData.nomor_barang,
      nama_barang: formData.nama_barang,
      merk_produk: formData.merk_produk,
      harga_barang: parseFloat(formData.harga_barang),
      tahun_pembelian: parseInt(formData.tahun_pembelian, 10),
      jumlah_barang: jumlahMasuk,
      kategori_id: formData.kategori_id,
      tanggal_masuk: formData.tanggal_masuk,
      keterangan: formData.keterangan || null,
      user_id: currentUser?.id ?? null,
      nama_pengguna: currentUser?.name ?? '',
    };

    try {
      if (editingItem) {
        const { error } = await supabase
          .from('barang_masuk')
          .update(dataToSubmit)
          .eq('id', editingItem.id);
        if (error) throw error;
        toast({
          title: 'Berhasil',
          description: 'Data barang masuk berhasil diperbarui.',
        });
      } else {
        const { error: masukError } = await supabase.from('barang_masuk').insert([dataToSubmit]);
        if (masukError) throw masukError;

        const existingStok = stokBarang.find((stok) => stok.nomor_barang === formData.nomor_barang);

        if (existingStok) {
          const { error: stokUpdateError } = await supabase
            .from('stok_barang')
            .update({
              jumlah_seluruh: parseInt(String(existingStok.jumlah_seluruh), 10) + jumlahMasuk,
              jumlah_sisa: parseInt(String(existingStok.jumlah_sisa), 10) + jumlahMasuk,
            })
            .eq('id', existingStok.id);
          if (stokUpdateError) throw stokUpdateError;
        } else {
          const newStok = {
            nomor_barang: formData.nomor_barang,
            nama_barang: formData.nama_barang,
            merk_produk: formData.merk_produk,
            harga_barang: parseFloat(formData.harga_barang),
            tahun_pembelian: parseInt(formData.tahun_pembelian, 10),
            jumlah_seluruh: jumlahMasuk,
            jumlah_sisa: jumlahMasuk,
            kategori_id: formData.kategori_id,
          };
          const { error: stokInsertError } = await supabase.from('stok_barang').insert([newStok]);
          if (stokInsertError) throw stokInsertError;
        }

        toast({
          title: 'Berhasil',
          description: 'Data barang masuk berhasil ditambahkan dan stok diperbarui.',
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

  const handleEdit = (item: BarangMasukItem) => {
    setEditingItem(item);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from('barang_masuk').delete().eq('id', id);
      if (error) throw error;
      toast({
        title: 'Berhasil',
        description: 'Data barang masuk berhasil dihapus.',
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
        title="Barang Masuk - SIMINSA"
        description="Kelola data barang masuk inventaris sekolah"
      />

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Barang Masuk</h1>
          <p className="text-gray-600 mt-2">Kelola data barang masuk inventaris sekolah</p>
        </motion.div>

        <Card className="card-shadow">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <span>Data Barang Masuk</span>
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
                      Tambah Barang Masuk
                    </Button>
                  </DialogTrigger>
                  <BarangMasukForm
                    onSubmit={handleSubmit}
                    editingItem={editingItem}
                    stokBarang={stokBarang}
                    kategoriBarang={kategoriBarang}
                    onClose={() => setIsDialogOpen(false)}
                  />
                </Dialog>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <BarangMasukTable
              data={filteredData}
              onEdit={handleEdit}
              onDelete={(id) => void handleDelete(id)}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default BarangMasuk;
