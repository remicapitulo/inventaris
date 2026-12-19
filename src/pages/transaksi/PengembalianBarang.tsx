import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, RotateCcw, CheckCircle } from 'lucide-react';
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
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabaseClient';
import { BarcodeScanButton } from '@/components/BarcodeScanner';

const PengembalianBarang = () => {
  const { pengembalianBarang, peminjamanBarang, stokBarang, refreshData } = useData();
  const { currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPeminjamanId, setSelectedPeminjamanId] = useState('');
  const [tanggalPengembalian, setTanggalPengembalian] = useState(
    new Date().toISOString().split('T')[0]
  );

  const activePeminjaman = peminjamanBarang.filter((item) => !item.dikembalikan);

  const filteredData = pengembalianBarang.filter((item) => {
    const namaPeminjam = item.anggota ? item.anggota.nama : '';
    const namaKategori = item.kategori_barang ? item.kategori_barang.nama_kategori : '';

    return (
      item.nama_barang.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.merk_produk.toLowerCase().includes(searchTerm.toLowerCase()) ||
      namaPeminjam.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.nomor_barang.toLowerCase().includes(searchTerm.toLowerCase()) ||
      namaKategori.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const handleReturn = async () => {
    const selectedPeminjaman = peminjamanBarang.find((p) => p.id === selectedPeminjamanId);

    if (!selectedPeminjaman) {
      toast({
        title: 'Error',
        description: 'Pilih peminjaman yang akan dikembalikan.',
        variant: 'destructive',
      });
      return;
    }

    const pengembalianData = {
      peminjaman_id: selectedPeminjaman.id,
      anggota_id: selectedPeminjaman.anggota_id,
      stok_barang_id: selectedPeminjaman.stok_barang_id,
      nomor_barang: selectedPeminjaman.nomor_barang,
      nama_barang: selectedPeminjaman.nama_barang,
      merk_produk: selectedPeminjaman.merk_produk,
      harga_barang: selectedPeminjaman.harga_barang,
      tahun_pembelian: selectedPeminjaman.tahun_pembelian,
      jumlah_barang: selectedPeminjaman.jumlah_barang,
      alasan_keterangan: selectedPeminjaman.alasan_keterangan,
      tanggal_peminjaman: selectedPeminjaman.tanggal_peminjaman,
      kategori_id: selectedPeminjaman.kategori_id,
      tanggal_pengembalian: tanggalPengembalian,
      user_id: currentUser?.id ?? null,
      nama_pengguna: currentUser?.name ?? '',
    };

    try {
      const { error: pengembalianError } = await supabase
        .from('pengembalian_barang')
        .insert([pengembalianData]);
      if (pengembalianError) throw pengembalianError;

      const { error: peminjamanError } = await supabase
        .from('peminjaman_barang')
        .update({ dikembalikan: true })
        .eq('id', selectedPeminjaman.id);
      if (peminjamanError) throw peminjamanError;

      const stokItem = stokBarang.find((stok) => stok.id === selectedPeminjaman.stok_barang_id);
      if (stokItem) {
        const { error: stokError } = await supabase
          .from('stok_barang')
          .update({
            jumlah_sisa:
              parseInt(String(stokItem.jumlah_sisa), 10) +
              parseInt(String(selectedPeminjaman.jumlah_barang), 10),
          })
          .eq('id', stokItem.id);
        if (stokError) throw stokError;
      }

      toast({
        title: 'Berhasil',
        description: 'Barang berhasil dikembalikan dan stok diperbarui.',
      });

      await refreshData();

      setSelectedPeminjamanId('');
      setTanggalPengembalian(new Date().toISOString().split('T')[0]);
      setIsDialogOpen(false);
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
    setSelectedPeminjamanId('');
    setTanggalPengembalian(new Date().toISOString().split('T')[0]);
  };

  return (
    <>
      <PageMeta
        title="Pengembalian Barang - SIMINSA"
        description="Kelola data pengembalian barang inventaris sekolah"
      />

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Pengembalian Barang</h1>
          <p className="text-gray-600 mt-2">Kelola data pengembalian barang inventaris sekolah</p>
        </motion.div>

        <Card className="card-shadow">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <CardTitle className="flex items-center space-x-2">
                <RotateCcw className="w-5 h-5 text-green-600" />
                <span>Data Pengembalian Barang</span>
              </CardTitle>

              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full sm:w-auto">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Cari pengembalian..."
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
                    <Button className="btn-primary" onClick={() => setIsDialogOpen(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Proses Pengembalian
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Proses Pengembalian Barang</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <Label htmlFor="pilihPeminjaman">
                            Pilih Peminjaman yang Akan Dikembalikan
                          </Label>
                          <BarcodeScanButton
                            iconOnly={false}
                            title="Scan Barcode Barang"
                            onScan={(code) => {
                              const found = activePeminjaman.find((p) => p.nomor_barang === code);
                              if (found) {
                                setSelectedPeminjamanId(found.id);
                                toast({
                                  title: 'Barang Ditemukan',
                                  description: `${found.nama_barang} dipilih untuk pengembalian.`,
                                });
                              } else {
                                toast({
                                  title: 'Tidak Ditemukan',
                                  description: `Tidak ada peminjaman aktif dengan nomor barang ${code}.`,
                                  variant: 'destructive',
                                });
                              }
                            }}
                          />
                        </div>
                        <Select
                          value={selectedPeminjamanId}
                          onValueChange={setSelectedPeminjamanId}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih peminjaman" />
                          </SelectTrigger>
                          <SelectContent>
                            {activePeminjaman.map((peminjaman) => (
                              <SelectItem key={peminjaman.id} value={peminjaman.id}>
                                {peminjaman.anggota ? peminjaman.anggota.nama : 'N/A'} -{' '}
                                {peminjaman.nama_barang} ({peminjaman.jumlah_barang} item)
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {selectedPeminjamanId &&
                        (() => {
                          const sp = peminjamanBarang.find((p) => p.id === selectedPeminjamanId);
                          if (!sp) return null;
                          return (
                            <div className="bg-blue-50 p-4 rounded-lg space-y-2">
                              <h4 className="font-semibold text-blue-800">Detail Peminjaman:</h4>
                              <div className="grid grid-cols-2 gap-2 text-sm">
                                <div>
                                  <strong>Peminjam:</strong> {sp.anggota ? sp.anggota.nama : 'N/A'}
                                </div>
                                <div>
                                  <strong>Barang:</strong> {sp.nama_barang}
                                </div>
                                <div>
                                  <strong>Merk:</strong> {sp.merk_produk}
                                </div>
                                <div>
                                  <strong>Jumlah:</strong> {sp.jumlah_barang}
                                </div>
                                <div>
                                  <strong>Tanggal Pinjam:</strong>{' '}
                                  {new Date(sp.tanggal_peminjaman).toLocaleDateString('id-ID')}
                                </div>
                                <div>
                                  <strong>Alasan:</strong> {sp.alasan_keterangan}
                                </div>
                              </div>
                            </div>
                          );
                        })()}

                      <div className="space-y-2">
                        <Label htmlFor="tanggalPengembalian">Tanggal Pengembalian</Label>
                        <Input
                          id="tanggalPengembalian"
                          type="date"
                          value={tanggalPengembalian}
                          onChange={(e) => setTanggalPengembalian(e.target.value)}
                          required
                        />
                      </div>

                      <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="outline" onClick={handleDialogClose}>
                          Batal
                        </Button>
                        <Button
                          onClick={() => void handleReturn()}
                          className="btn-primary"
                          disabled={!selectedPeminjamanId}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Proses Pengembalian
                        </Button>
                      </div>
                    </div>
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
                    <th className="text-left p-3 font-semibold text-gray-700">Nama Peminjam</th>
                    <th className="text-left p-3 font-semibold text-gray-700">No. Barang</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Nama Barang</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Merk</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Jumlah</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Tanggal Kembali</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Kategori</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Pengguna</th>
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
                        <td className="p-3 text-sm font-medium">
                          {item.anggota ? item.anggota.nama : 'N/A'}
                        </td>
                        <td className="p-3 text-sm">{item.nomor_barang}</td>
                        <td className="p-3 text-sm">{item.nama_barang}</td>
                        <td className="p-3 text-sm">{item.merk_produk}</td>
                        <td className="p-3 text-sm">{item.jumlah_barang}</td>
                        <td className="p-3 text-sm">
                          {new Date(item.tanggal_pengembalian).toLocaleDateString('id-ID')}
                        </td>
                        <td className="p-3 text-sm">
                          {item.kategori_barang ? item.kategori_barang.nama_kategori : 'N/A'}
                        </td>
                        <td className="p-3 text-sm">{item.nama_pengguna}</td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="text-center p-8 text-gray-500">
                        {searchTerm
                          ? 'Tidak ada data yang sesuai dengan pencarian'
                          : 'Belum ada data pengembalian barang'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {activePeminjaman.length > 0 && (
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-orange-600" />
                <span>Peminjaman Aktif</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activePeminjaman.map((item) => (
                  <div
                    key={item.id}
                    className="bg-orange-50 p-4 rounded-lg border border-orange-200"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <h4 className="font-semibold text-orange-800">{item.nama_barang}</h4>
                        <span className="text-xs bg-orange-200 text-orange-800 px-2 py-1 rounded">
                          {item.jumlah_barang} item
                        </span>
                      </div>
                      <p className="text-sm text-orange-700">
                        Peminjam: {item.anggota ? item.anggota.nama : 'N/A'}
                      </p>
                      <p className="text-sm text-orange-600">Merk: {item.merk_produk}</p>
                      <p className="text-xs text-orange-600">
                        Dipinjam: {new Date(item.tanggal_peminjaman).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
};

export default PengembalianBarang;
