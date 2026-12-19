import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { Plus, Search, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabaseClient';
import BarangMasukForm from '@/components/transaksi/barang-masuk/BarangMasukForm';
import BarangMasukTable from '@/components/transaksi/barang-masuk/BarangMasukTable';

const BarangMasuk = () => {
  const { barangMasuk, stokBarang, kategoriBarang, refreshData } = useData();
  const { currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const filteredData = barangMasuk.filter(item => {
    const nama_kategori = item.kategori_barang ? item.kategori_barang.nama_kategori : '';
    return item.nama_barang.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.merk_produk.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.nomor_barang.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (nama_kategori && nama_kategori.toLowerCase().includes(searchTerm.toLowerCase()));
  });

  useEffect(() => {
    if (!isDialogOpen) {
      setEditingItem(null);
    }
  }, [isDialogOpen]);

  const handleSubmit = async (formData) => {
    const dataToSubmit = {
      ...formData,
      harga_barang: parseFloat(formData.harga_barang),
      tahun_pembelian: parseInt(formData.tahun_pembelian),
      jumlah_barang: parseInt(formData.jumlah_barang),
      keterangan: formData.keterangan || null,
      user_id: currentUser.id,
      nama_pengguna: currentUser.name
    };
    
    try {
      if (editingItem) {
        const { kategori_barang, ...updateData } = dataToSubmit;
        const { error } = await supabase
          .from('barang_masuk')
          .update(updateData)
          .eq('id', editingItem.id);
        if (error) throw error;
        toast({
          title: "Berhasil",
          description: "Data barang masuk berhasil diperbarui.",
        });
      } else {
        const { error: masukError } = await supabase
          .from('barang_masuk')
          .insert([dataToSubmit]);
        if (masukError) throw masukError;
        
        const existingStok = stokBarang.find(stok => stok.nomor_barang === formData.nomor_barang);
        
        if (existingStok) {
          const { error: stokUpdateError } = await supabase
            .from('stok_barang')
            .update({ 
              jumlah_seluruh: parseInt(existingStok.jumlah_seluruh) + parseInt(formData.jumlah_barang),
              jumlah_sisa: parseInt(existingStok.jumlah_sisa) + parseInt(formData.jumlah_barang)
            })
            .eq('id', existingStok.id);
          if (stokUpdateError) throw stokUpdateError;
        } else {
          const newStok = {
            nomor_barang: formData.nomor_barang,
            nama_barang: formData.nama_barang,
            merk_produk: formData.merk_produk,
            harga_barang: parseFloat(formData.harga_barang),
            tahun_pembelian: parseInt(formData.tahun_pembelian),
            jumlah_seluruh: parseInt(formData.jumlah_barang),
            jumlah_sisa: parseInt(formData.jumlah_barang),
            kategori_id: formData.kategori_id
          };
          const { error: stokInsertError } = await supabase
            .from('stok_barang')
            .insert([newStok]);
          if (stokInsertError) throw stokInsertError;
        }
        
        toast({
          title: "Berhasil",
          description: "Data barang masuk berhasil ditambahkan dan stok diperbarui.",
        });
      }
      
      refreshData();
      setIsDialogOpen(false);

    } catch (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      const { error } = await supabase.from('barang_masuk').delete().eq('id', id);
      if (error) throw error;
      toast({
        title: "Berhasil",
        description: "Data barang masuk berhasil dihapus.",
      });
      refreshData();
    } catch (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Helmet>
        <title>Barang Masuk - SIMINSA</title>
        <meta name="description" content="Kelola data barang masuk inventaris sekolah" />
      </Helmet>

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
                    className="pl-10 w-full sm:w-64"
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
              onDelete={handleDelete}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default BarangMasuk;