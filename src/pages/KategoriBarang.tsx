import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Edit, Trash2, Layers } from 'lucide-react';
import { PageMeta } from '@/components/PageMeta';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useData, type KategoriItem } from '@/contexts/DataContext';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabaseClient';

const KategoriBarang = () => {
  const { kategoriBarang, refreshData } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<KategoriItem | null>(null);
  const [formData, setFormData] = useState({
    nama_kategori: '',
    deskripsi: '',
  });

  const filteredData = kategoriBarang.filter(
    (item) =>
      item.nama_kategori.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.deskripsi && item.deskripsi.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const resetForm = () => {
    setFormData({
      nama_kategori: '',
      deskripsi: '',
    });
    setEditingItem(null);
  };

  useEffect(() => {
    if (!isDialogOpen) {
      resetForm();
    }
  }, [isDialogOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) {
        const { error } = await supabase
          .from('kategori_barang')
          .update(formData)
          .eq('id', editingItem.id);
        if (error) throw error;
        toast({
          title: 'Berhasil',
          description: 'Data kategori barang berhasil diperbarui.',
        });
      } else {
        const { error } = await supabase.from('kategori_barang').insert([formData]);
        if (error) throw error;
        toast({
          title: 'Berhasil',
          description: 'Data kategori barang berhasil ditambahkan.',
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

  const handleEdit = (item: KategoriItem) => {
    setEditingItem(item);
    setFormData({
      nama_kategori: item.nama_kategori,
      deskripsi: item.deskripsi || '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from('kategori_barang').delete().eq('id', id);
      if (error) throw error;
      toast({
        title: 'Berhasil',
        description: 'Data kategori barang berhasil dihapus.',
      });
      await refreshData();
    } catch (error) {
      toast({
        title: 'Gagal Hapus',
        description:
          'Tidak dapat menghapus kategori yang masih digunakan oleh stok barang. ' +
          (error instanceof Error ? error.message : ''),
        variant: 'destructive',
      });
    }
  };

  return (
    <>
      <PageMeta
        title="Kategori Barang - SIMINSA"
        description="Kelola data kategori barang inventaris sekolah"
      />

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Kategori Barang</h1>
          <p className="text-gray-600 mt-2">Kelola data kategori barang inventaris sekolah</p>
        </motion.div>

        <Card className="card-shadow">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <CardTitle className="flex items-center space-x-2">
                <Layers className="w-5 h-5 text-blue-600" />
                <span>Data Kategori Barang</span>
              </CardTitle>

              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full sm:w-auto">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Cari kategori..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full sm:w-64"
                  />
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="btn-primary">
                      <Plus className="w-4 h-4 mr-2" />
                      Tambah Kategori
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>
                        {editingItem ? 'Edit Kategori Barang' : 'Tambah Kategori Barang'}
                      </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="nama_kategori">Nama Kategori</Label>
                        <Input
                          id="nama_kategori"
                          value={formData.nama_kategori}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, nama_kategori: e.target.value }))
                          }
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="deskripsi">Deskripsi (Opsional)</Label>
                        <Input
                          id="deskripsi"
                          value={formData.deskripsi}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, deskripsi: e.target.value }))
                          }
                        />
                      </div>

                      <div className="flex justify-end space-x-2 pt-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsDialogOpen(false)}
                        >
                          Batal
                        </Button>
                        <Button type="submit" className="btn-primary">
                          {editingItem ? 'Perbarui' : 'Simpan'}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left p-3 font-semibold text-gray-700">Nama Kategori</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Deskripsi</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item, index) => (
                      <motion.tr
                        key={item.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-b border-gray-100 table-hover"
                      >
                        <td className="p-3 text-sm font-medium">{item.nama_kategori}</td>
                        <td className="p-3 text-sm">{item.deskripsi || '-'}</td>
                        <td className="p-3">
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline" onClick={() => handleEdit(item)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => void handleDelete(item.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="text-center p-8 text-gray-500">
                        {searchTerm
                          ? 'Tidak ada data yang sesuai dengan pencarian'
                          : 'Belum ada data kategori barang'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default KategoriBarang;
