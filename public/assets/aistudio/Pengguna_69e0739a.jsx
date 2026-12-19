import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { Plus, Search, Edit, Trash2, UserCog, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabaseClient';

const Pengguna = () => {
  const { pengguna, refreshData, loading } = useData();
  const { currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    role: ''
  });

  const roleOptions = [
    'Administrator',
    'Tata Usaha',
    'Sarpras'
  ];

  const filteredData = useMemo(() => {
    if (!pengguna) return [];
    return pengguna.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.role.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [pengguna, searchTerm]);

  const canModify = (item) => {
    if (!currentUser) return false;
    if (currentUser.role === 'Administrator') return true;
    if ((currentUser.role === 'Tata Usaha' || currentUser.role === 'Sarpras') && item.role === 'Administrator') {
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingItem) {
        if (!canModify(editingItem)) {
          toast({ title: "Aksi Ditolak", description: "Anda tidak memiliki izin untuk mengubah data Administrator.", variant: "destructive" });
          return;
        }
        const dataToUpdate = {
            name: formData.name,
            username: formData.username,
            role: formData.role,
        };
        if (formData.password) {
            dataToUpdate.password = formData.password;
        }

        const { error } = await supabase
          .from('users_app')
          .update(dataToUpdate)
          .eq('id', editingItem.id);
        if (error) throw error;
        toast({
          title: "Berhasil",
          description: "Data pengguna berhasil diperbarui.",
        });
      } else {
        if (!formData.password) {
            toast({
                title: "Error",
                description: "Password wajib diisi untuk pengguna baru.",
                variant: "destructive",
            });
            return;
        }
        const { error } = await supabase
          .from('users_app')
          .insert([formData]);
        if (error) throw error;
        toast({
          title: "Berhasil",
          description: "Data pengguna berhasil ditambahkan.",
        });
      }
      refreshData();
      resetForm();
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
    if (!canModify(item)) {
      toast({ title: "Aksi Ditolak", description: "Anda tidak memiliki izin untuk mengubah data Administrator.", variant: "destructive" });
      return;
    }
    setEditingItem(item);
    setFormData({...item, password: ''}); 
    setIsDialogOpen(true);
  };

  const handleDelete = async (id) => {
    const itemToDelete = pengguna.find(p => p.id === id);
    if (!canModify(itemToDelete)) {
      toast({ title: "Aksi Ditolak", description: "Anda tidak memiliki izin untuk menghapus Administrator.", variant: "destructive" });
      return;
    }
    try {
      const { error } = await supabase.from('users_app').delete().eq('id', id);
      if (error) throw error;
      toast({
        title: "Berhasil",
        description: "Data pengguna berhasil dihapus.",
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

  const resetForm = () => {
    setFormData({
      name: '',
      username: '',
      password: '',
      role: ''
    });
    setEditingItem(null);
    setShowPassword(false);
  };

  const handleDialogChange = (open) => {
    if(!open) {
      resetForm();
    }
    setIsDialogOpen(open);
  };

  if (loading) {
    return (
        <>
            <Helmet>
                <title>Memuat... - SIMINSA</title>
            </Helmet>
            <div className="space-y-6 animate-pulse">
                <div className="space-y-2">
                  <div className="h-8 bg-gray-200 rounded-md w-1/4"></div>
                  <div className="h-4 bg-gray-200 rounded-md w-1/2"></div>
                </div>
                <Card className="card-shadow">
                    <CardHeader>
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                            <div className="h-6 bg-gray-200 rounded-md w-1/3"></div>
                            <div className="flex space-x-2">
                                <div className="h-10 bg-gray-300 rounded-md w-24"></div>
                                <div className="h-10 bg-gray-300 rounded-md w-32"></div>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                       <div className="h-64 bg-gray-200 rounded-md"></div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Pengguna - SIMINSA</title>
        <meta name="description" content="Kelola data pengguna sistem inventaris sekolah" />
      </Helmet>

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Pengguna</h1>
          <p className="text-gray-600 mt-2">Kelola data pengguna sistem inventaris sekolah</p>
        </motion.div>

        <Card className="card-shadow">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <CardTitle className="flex items-center space-x-2">
                <UserCog className="w-5 h-5 text-blue-600" />
                <span>Data Pengguna</span>
              </CardTitle>
              
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full sm:w-auto">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Cari pengguna..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full sm:w-64"
                  />
                </div>
                
                <Dialog open={isDialogOpen} onOpenChange={handleDialogChange}>
                  <DialogTrigger asChild>
                    <Button className="btn-primary" onClick={() => {resetForm(); setIsDialogOpen(true);}}>
                      <Plus className="w-4 h-4 mr-2" />
                      Tambah Pengguna
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>
                        {editingItem ? 'Edit Pengguna' : 'Tambah Pengguna'}
                      </DialogTitle>
                    </DialogHeader>
                    
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Nama Lengkap</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input
                          id="username"
                          value={formData.username}
                          onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <div className="relative">
                          <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={formData.password}
                            onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                            placeholder={editingItem ? "Kosongkan jika tidak ingin mengubah" : "Wajib diisi untuk pengguna baru"}
                            required={!editingItem} 
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="role">Kategori Pengguna</Label>
                        <Select value={formData.role} onValueChange={(value) => setFormData(prev => ({ ...prev, role: value }))} required>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih kategori pengguna" />
                          </SelectTrigger>
                          <SelectContent>
                            {roleOptions.map((role) => (
                              <SelectItem key={role} value={role}>
                                {role}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="outline" onClick={() => handleDialogChange(false)}>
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
                    <th className="text-left p-3 font-semibold text-gray-700">Username</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Kategori</th>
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
                        <td className="p-3 text-sm font-medium">{item.name}</td>
                        <td className="p-3 text-sm">{item.username}</td>
                        <td className="p-3 text-sm">{item.role}</td>
                        <td className="p-3">
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(item)}
                              disabled={!canModify(item)}
                              title={!canModify(item) ? "Anda tidak memiliki izin" : "Edit Pengguna"}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDelete(item.id)}
                              className="text-red-600 hover:text-red-700"
                              disabled={!canModify(item)}
                              title={!canModify(item) ? "Anda tidak memiliki izin" : "Hapus Pengguna"}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center p-8 text-gray-500">
                        {searchTerm ? 'Tidak ada data yang sesuai dengan pencarian' : 'Belum ada data pengguna'}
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

export default Pengguna;