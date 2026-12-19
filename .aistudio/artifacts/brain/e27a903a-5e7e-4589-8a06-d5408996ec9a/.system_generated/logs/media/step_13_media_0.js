import React, { useState, useEffect } from 'react';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/use-toast';

const BarangKeluarForm = ({ onSubmit, editingItem, stokBarang, kategoriBarang, onClose, barangKeluar }) => {
  const [formData, setFormData] = useState({
    nomor_barang: '',
    nama_barang: '',
    merk_produk: '',
    harga_barang: '',
    tahun_pembelian: '',
    tahun_kerusakan: null,
    jumlah_barang: '',
    alasan_keterangan: '',
    kategori_id: '',
    tanggal_keluar: new Date().toISOString().split('T')[0]
  });
  const [isNomorBarangFound, setIsNomorBarangFound] = useState(false);
  const [foundStokItem, setFoundStokItem] = useState(null);

  const resetForm = () => {
    setFormData({
      nomor_barang: '',
      nama_barang: '',
      merk_produk: '',
      harga_barang: '',
      tahun_pembelian: '',
      tahun_kerusakan: null,
      jumlah_barang: '',
      alasan_keterangan: '',
      kategori_id: '',
      tanggal_keluar: new Date().toISOString().split('T')[0]
    });
    setIsNomorBarangFound(false);
    setFoundStokItem(null);
  };
  
  useEffect(() => {
    if (editingItem) {
      const originalItem = barangKeluar.find(bk => bk.id === editingItem.id);
      setFormData({
        ...originalItem,
        harga_barang: originalItem.harga_barang.toString(),
        tahun_pembelian: originalItem.tahun_pembelian.toString(),
        jumlah_barang: originalItem.jumlah_barang.toString(),
        tahun_kerusakan: originalItem.tahun_kerusakan ? originalItem.tahun_kerusakan.toString() : '',
        tanggal_keluar: originalItem.tanggal_keluar ? new Date(originalItem.tanggal_keluar).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      });
      const stok = stokBarang.find(s => s.nomor_barang === originalItem.nomor_barang);
      setFoundStokItem(stok);
      setIsNomorBarangFound(!!stok);
    } else {
      resetForm();
    }
  }, [editingItem, barangKeluar, stokBarang]);

  const handleNomorBarangChange = (e) => {
    const nomor = e.target.value;
    setFormData(prev => ({ ...prev, nomor_barang: nomor }));

    if (nomor) {
      const existingStok = stokBarang.find(stok => stok.nomor_barang === nomor);
      if (existingStok) {
        setFormData(prev => ({
          ...prev,
          stok_barang_id: existingStok.id,
          nama_barang: existingStok.nama_barang,
          merk_produk: existingStok.merk_produk,
          kategori_id: existingStok.kategori_id,
          harga_barang: existingStok.harga_barang.toString(),
          tahun_pembelian: existingStok.tahun_pembelian.toString(),
        }));
        setIsNomorBarangFound(true);
        setFoundStokItem(existingStok);
      } else {
        setIsNomorBarangFound(false);
        setFoundStokItem(null);
        if (!editingItem) {
          setFormData(prev => ({
            ...prev,
            nama_barang: '', merk_produk: '', kategori_id: '', harga_barang: '',
            tahun_pembelian: '', stok_barang_id: null,
          }));
        }
      }
    } else {
      setIsNomorBarangFound(false);
      setFoundStokItem(null);
      if (!editingItem) { resetForm(); }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isNomorBarangFound) {
      toast({
        title: "Error",
        description: "Nomor barang tidak ditemukan. Silakan masukkan nomor barang yang valid.",
        variant: "destructive"
      });
      return;
    }
    onSubmit(formData, foundStokItem);
  };

  return (
    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>
          {editingItem ? 'Edit Barang Keluar' : 'Tambah Barang Keluar'}
        </DialogTitle>
      </DialogHeader>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="nomor_barang">Nomor Barang</Label>
            <Input
              id="nomor_barang"
              value={formData.nomor_barang}
              onChange={handleNomorBarangChange}
              required
              disabled={!!editingItem}
            />
            {!isNomorBarangFound && formData.nomor_barang && !editingItem && (
              <p className="text-xs text-red-600">Nomor barang tidak ditemukan di stok.</p>
            )}
            {isNomorBarangFound && !editingItem && (
              <p className="text-xs text-green-600">Nomor barang ditemukan. Sisa: {foundStokItem?.jumlah_sisa || 'N/A'}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="nama_barang">Nama Barang</Label>
            <Input id="nama_barang" value={formData.nama_barang} readOnly className="bg-gray-100" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="merk_produk">Merk Produk</Label>
            <Input id="merk_produk" value={formData.merk_produk} readOnly className="bg-gray-100" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="harga_barang">Harga Barang</Label>
            <Input id="harga_barang" type="number" value={formData.harga_barang} readOnly className="bg-gray-100" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tahun_pembelian">Tahun Pembelian</Label>
            <Input id="tahun_pembelian" type="number" value={formData.tahun_pembelian} readOnly className="bg-gray-100" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tahun_kerusakan">Tahun Kerusakan/Hilang (Opsional)</Label>
            <Input
              id="tahun_kerusakan"
              type="number"
              value={formData.tahun_kerusakan || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, tahun_kerusakan: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="jumlah_barang">Jumlah Barang</Label>
            <Input
              id="jumlah_barang"
              type="number"
              value={formData.jumlah_barang}
              onChange={(e) => setFormData(prev => ({ ...prev, jumlah_barang: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tanggal_keluar">Tanggal Keluar</Label>
            <Input
              id="tanggal_keluar"
              type="date"
              value={formData.tanggal_keluar}
              onChange={(e) => setFormData(prev => ({ ...prev, tanggal_keluar: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="kategori_id">Kategori Barang</Label>
            <Select value={formData.kategori_id} disabled>
              <SelectTrigger className="bg-gray-100">
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                {kategoriBarang.map((kategori) => (
                  <SelectItem key={kategori.id} value={kategori.id}>
                    {kategori.nama_kategori}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="alasan_keterangan">Alasan/Keterangan</Label>
            <Textarea
              id="alasan_keterangan"
              value={formData.alasan_keterangan}
              onChange={(e) => setFormData(prev => ({ ...prev, alasan_keterangan: e.target.value }))}
              required
            />
          </div>
        </div>
        <div className="flex justify-end space-x-2 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" className="btn-primary" disabled={!isNomorBarangFound}>
            {editingItem ? 'Perbarui' : 'Simpan'}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
};

export default BarangKeluarForm;