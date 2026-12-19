import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Edit, Trash2, Users } from 'lucide-react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useData, type AnggotaItem } from '@/contexts/DataContext';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabaseClient';

const jabatanOptions = [
  'Guru',
  'Kepala Sekolah',
  'Wakil Kepala Sekolah',
  'Tata Usaha',
  'Bendahara',
  'Pustakawan',
  'Laboran',
  'Satpam',
  'Cleaning Service',
  'Siswa',
  'Lainnya',
];

const departemenOptions = [
  'Kepala Sekolah',
  'Tata Usaha',
  'Kurikulum',
  'Kesiswaan',
  'Sarana Prasarana',
  'Humas',
  'Perpustakaan',
  'Laboratorium',
  'Matematika',
  'Bahasa Indonesia',
  'Bahasa Inggris',
  'IPA',
  'IPS',
  'Seni Budaya',
  'Olahraga',
  'Agama',
  'PKn',
  'TIK',
  'Lainnya',
];

const emptyForm = {
  nama: '',
  nip: '',
  jabatan: '',
  departemen: '',
  telepon: '',
  email: '',
  alamat: '',
};

const Anggota = () => {
  const { anggota, refreshData } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AnggotaItem | null>(null);
  const [formData, setFormData] = useState(emptyForm);

  const filteredData = anggota.filter(
    (item) =>
      item.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.nip && item.nip.toLowerCase().includes(searchTerm.toLowerCase())) ||
      item.jabatan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.departemen && item.departemen.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingItem(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingItem) {
        const { error } = await supabase
          .from('anggota')
          .update(formData)
          .eq('id', editingItem.id);
        if (error) throw error;
        toast({
          title: 'Berhasil',
          description: 'Data anggota berhasil diperbarui.',
        });
      } else {
        const { error } = await supabase.from('anggota').insert([formData]);
        if (error) throw error;
        toast({
          title: 'Berhasil',
          description: 'Data anggota berhasil ditambahkan.',
        });
      }
      await refreshData();
      resetForm();
      setIsDialogOpen(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Terjadi kesalahan.',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (item: AnggotaItem) => {
    setEditingItem(item);
    setFormData({
      nama: item.nama || '',
      nip: item.nip || '',
      jabatan: item.jabatan || '',
      departemen: item.departemen || '',
      telepon: item.telepon || '',
      email: item.email || '',
      alamat: item.alamat || '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from('anggota').delete().eq('id', id);
      if (error) throw error;
      toast({
        title: 'Berhasil',
        description: 'Data anggota berhasil dihapus.',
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

  const handleDialogChange = (open: boolean) => {
    if (!open) {
      resetForm();
    }
    setIsDialogOpen(open);
  };

  return (
    <>
      <PageMeta
        title="Anggota - SIMINSA"
        description="Kelola data anggota penerima dan peminjam barang inventaris sekolah"
      />

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Anggota</h1>
          <p className="text-gray-600 mt-2">
            Kelola data anggota penerima dan peminjam barang inventaris sekolah
          </p>
        </motion.div>

        <Card className="card-shadow">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <CardTitle className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-blue-600" />
                <span>Data Anggota</span>
              </CardTitle>

              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full sm:w-auto">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Cari anggota..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full sm:w-64"
                  />
                </div>

                <Dialog open={isDialogOpen} onOpenChange={handleDialogChange}>
                  <DialogTrigger asChild>
                    <Button
                      className="btn-primary"
                      onClick={() => {
                        resetForm();
                        setIsDialogOpen(true);
                      }}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Tambah Anggota
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{editingItem ? 'Edit Anggota' : 'Tambah Anggota'}</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="nama">Nama Lengkap</Label>
                          <Input
                            id="nama"
                            value={formData.nama}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, nama: e.target.value }))
                            }
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="nip">NIP/NIS</Label>
                          <Input
                            id="nip"
                            value={formData.nip}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, nip: e.target.value }))
                            }
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="jabatan">Jabatan</Label>
                          <Select
                            value={formData.jabatan}
                            onValueChange={(value) =>
                              setFormData((prev) => ({ ...prev, jabatan: value }))
                            }
                            required
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih jabatan" />
                            </SelectTrigger>
                            <SelectContent className="max-h-56">
                              {jabatanOptions.map((jabatan) => (
                                <SelectItem key={jabatan} value={jabatan}>
                                  {jabatan}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="departemen">Departemen/Kelas</Label>
                          <Select
                            value={formData.departemen}
                            onValueChange={(value) =>
                              setFormData((prev) => ({ ...prev, departemen: value }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih departemen" />
                            </SelectTrigger>
                            <SelectContent className="max-h-56">
                              {departemenOptions.map((departemen) => (
                                <SelectItem key={departemen} value={departemen}>
                                  {departemen}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="telepon">Nomor Telepon</Label>
                          <Input
                            id="telepon"
                            value={formData.telepon}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, telepon: e.target.value }))
                            }
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, email: e.target.value }))
                            }
                          />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="alamat">Alamat</Label>
                          <Input
                            id="alamat"
                            value={formData.alamat}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, alamat: e.target.value }))
                            }
                          />
                        </div>
                      </div>

                      <div className="flex justify-end space-x-2 pt-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => handleDialogChange(false)}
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
                    <th className="text-left p-3 font-semibold text-gray-700">Nama</th>
                    <th className="text-left p-3 font-semibold text-gray-700">NIP/NIS</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Jabatan</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Departemen</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Telepon</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Email</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Alamat</th>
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
                        <td className="p-3 text-sm font-medium">{item.nama}</td>
                        <td className="p-3 text-sm">{item.nip}</td>
                        <td className="p-3 text-sm">{item.jabatan}</td>
                        <td className="p-3 text-sm">{item.departemen}</td>
                        <td className="p-3 text-sm">{item.telepon}</td>
                        <td className="p-3 text-sm">{item.email}</td>
                        <td className="p-3 text-sm">{item.alamat}</td>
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
                      <td colSpan={8} className="text-center p-8 text-gray-500">
                        {searchTerm
                          ? 'Tidak ada data yang sesuai dengan pencarian'
                          : 'Belum ada data anggota'}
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

export default Anggota;
