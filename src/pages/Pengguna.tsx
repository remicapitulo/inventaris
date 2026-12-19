import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Edit, Trash2, UserCog, Eye, EyeOff } from 'lucide-react';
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
import { useData, type PenggunaItem } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/use-toast';
import { supabase, createEphemeralAuthClient } from '@/lib/supabaseClient';

const roleOptions = ['Administrator', 'Tata Usaha', 'Sarpras'];

const Pengguna = () => {
  const { pengguna, refreshData, loading } = useData();
  const { currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PenggunaItem | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    role: '',
  });

  const filteredData = useMemo(() => {
    if (!pengguna) return [];
    const q = searchTerm.toLowerCase();
    return pengguna.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.username.toLowerCase().includes(q) ||
        (item.email || '').toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q)
    );
  }, [pengguna, searchTerm]);

  const isCurrentUserItem = (item?: PenggunaItem) => {
    if (!currentUser || !item) return false;
    return (
      (Boolean(item.auth_user_id) && item.auth_user_id === currentUser.authUserId) ||
      (Boolean(currentUser.id) && item.id === currentUser.id)
    );
  };

  const canModify = (item?: PenggunaItem) => {
    if (!currentUser || !item) return false;
    if (currentUser.role === 'Administrator') return true;
    if (
      (currentUser.role === 'Tata Usaha' || currentUser.role === 'Sarpras') &&
      item.role === 'Administrator'
    ) {
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData({
      name: '',
      username: '',
      email: '',
      password: '',
      role: '',
    });
    setEditingItem(null);
    setShowPassword(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const cleanName = formData.name.trim();
      const cleanUsername = formData.username.trim();
      const cleanEmail = formData.email.trim().toLowerCase();

      if (!formData.role) {
        toast({
          title: 'Error',
          description: 'Kategori pengguna wajib dipilih.',
          variant: 'destructive',
        });
        return;
      }

      if (editingItem) {
        if (!canModify(editingItem)) {
          toast({
            title: 'Aksi Ditolak',
            description: 'Anda tidak memiliki izin untuk mengubah data Administrator.',
            variant: 'destructive',
          });
          return;
        }
        const dataToUpdate: Record<string, string> = {
          name: cleanName,
          username: cleanUsername,
          role: formData.role,
        };

        const { error } = await supabase
          .from('users_app')
          .update(dataToUpdate)
          .eq('id', editingItem.id);
        if (error) throw error;
        toast({
          title: 'Berhasil',
          description: 'Data pengguna berhasil diperbarui.',
        });
      } else {
        if (!cleanEmail) {
          toast({
            title: 'Error',
            description: 'Email wajib diisi untuk pengguna baru.',
            variant: 'destructive',
          });
          return;
        }
        if (formData.password.length < 6) {
          toast({
            title: 'Error',
            description: 'Password minimal 6 karakter untuk Supabase Auth.',
            variant: 'destructive',
          });
          return;
        }

        const ephemeralClient = createEphemeralAuthClient();
        const { data: signUpData, error: signUpError } = await ephemeralClient.auth.signUp({
          email: cleanEmail,
          password: formData.password,
          options: {
            data: {
              name: cleanName,
              username: cleanUsername,
              role: formData.role,
            },
          },
        });

        if (signUpError) throw signUpError;
        if (
          !signUpData.user ||
          (Array.isArray(signUpData.user.identities) && signUpData.user.identities.length === 0)
        ) {
          throw new Error('Email sudah terdaftar di Supabase Auth.');
        }

        const { error: insertError } = await supabase.from('users_app').insert([
          {
            auth_user_id: signUpData.user.id,
            email: cleanEmail,
            name: cleanName,
            username: cleanUsername,
            role: formData.role,
          },
        ]);
        if (insertError) throw insertError;

        toast({
          title: 'Berhasil',
          description: signUpData.session
            ? 'Akun pengguna berhasil ditambahkan.'
            : 'Akun dibuat. Jika konfirmasi email aktif, pengguna perlu verifikasi email sebelum login.',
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
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (item: PenggunaItem) => {
    if (!canModify(item)) {
      toast({
        title: 'Aksi Ditolak',
        description: 'Anda tidak memiliki izin untuk mengubah data Administrator.',
        variant: 'destructive',
      });
      return;
    }
    setEditingItem(item);
    setFormData({
      name: item.name,
      username: item.username,
      email: item.email || '',
      role: item.role,
      password: '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    const itemToDelete = pengguna.find((p) => p.id === id);
    if (!canModify(itemToDelete)) {
      toast({
        title: 'Aksi Ditolak',
        description: 'Anda tidak memiliki izin untuk menghapus Administrator.',
        variant: 'destructive',
      });
      return;
    }
    if (isCurrentUserItem(itemToDelete)) {
      toast({
        title: 'Aksi Ditolak',
        description: 'Anda tidak dapat menghapus akun yang sedang aktif.',
        variant: 'destructive',
      });
      return;
    }
    try {
      const { error } = await supabase.from('users_app').delete().eq('id', id);
      if (error) throw error;
      toast({
        title: 'Berhasil',
        description: 'Profil pengguna dihapus. Hapus juga akun di Supabase Auth jika tidak dipakai lagi.',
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

  if (loading) {
    return (
      <>
        <PageMeta title="Memuat... - SIMINSA" />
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
      <PageMeta
        title="Pengguna - SIMINSA"
        description="Kelola data pengguna sistem inventaris sekolah"
      />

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
                    <Button
                      className="btn-primary"
                      onClick={() => {
                        resetForm();
                        setIsDialogOpen(true);
                      }}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Tambah Pengguna
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{editingItem ? 'Edit Pengguna' : 'Tambah Pengguna'}</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Nama Lengkap</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, name: e.target.value }))
                          }
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input
                          id="username"
                          value={formData.username}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, username: e.target.value }))
                          }
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email (Login Supabase Auth)</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="contoh@sekolah.sch.id"
                          value={formData.email}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, email: e.target.value }))
                          }
                          disabled={Boolean(editingItem)}
                          required={!editingItem}
                        />
                        {editingItem && (
                          <p className="text-xs text-gray-500">
                            Email & password dikelola melalui Supabase Dashboard → Authentication →
                            Users.
                          </p>
                        )}
                      </div>

                      {!editingItem && (
                        <div className="space-y-2">
                          <Label htmlFor="password">Password</Label>
                          <div className="relative">
                            <Input
                              id="password"
                              type={showPassword ? 'text' : 'password'}
                              value={formData.password}
                              onChange={(e) =>
                                setFormData((prev) => ({ ...prev, password: e.target.value }))
                              }
                              placeholder="Minimal 6 karakter"
                              minLength={6}
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                              aria-label={
                                showPassword ? 'Sembunyikan password' : 'Tampilkan password'
                              }
                            >
                              {showPassword ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label htmlFor="role">Kategori Pengguna</Label>
                        <Select
                          value={formData.role}
                          onValueChange={(value) => setFormData((prev) => ({ ...prev, role: value }))}
                          required
                        >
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
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => handleDialogChange(false)}
                          disabled={submitting}
                        >
                          Batal
                        </Button>
                        <Button type="submit" className="btn-primary" disabled={submitting}>
                          {submitting ? 'Menyimpan...' : editingItem ? 'Perbarui' : 'Simpan'}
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
                    <th className="text-left p-3 font-semibold text-gray-700">Email</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Kategori</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item, index) => {
                      const isSelf = isCurrentUserItem(item);
                      return (
                        <motion.tr
                          key={item.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: index * 0.05 }}
                          className="border-b border-gray-100 table-hover"
                        >
                          <td className="p-3 text-sm font-medium">{item.name}</td>
                          <td className="p-3 text-sm">{item.username}</td>
                          <td className="p-3 text-sm text-gray-600">{item.email || '-'}</td>
                          <td className="p-3 text-sm">{item.role}</td>
                          <td className="p-3">
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEdit(item)}
                                disabled={!canModify(item)}
                                title={
                                  !canModify(item) ? 'Anda tidak memiliki izin' : 'Edit Pengguna'
                                }
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => void handleDelete(item.id)}
                                className="text-red-600 hover:text-red-700"
                                disabled={!canModify(item) || isSelf}
                                title={
                                  isSelf
                                    ? 'Akun aktif tidak dapat dihapus'
                                    : !canModify(item)
                                      ? 'Anda tidak memiliki izin'
                                      : 'Hapus Pengguna'
                                }
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="text-center p-8 text-gray-500">
                        {searchTerm
                          ? 'Tidak ada data yang sesuai dengan pencarian'
                          : 'Belum ada data pengguna'}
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
