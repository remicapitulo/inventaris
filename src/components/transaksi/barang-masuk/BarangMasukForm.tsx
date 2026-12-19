import React, { useState, useEffect } from 'react';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { BarangMasukItem, KategoriItem, StokBarangItem } from '@/contexts/DataContext';
import { BarcodeScanButton } from '@/components/BarcodeScanner';

export interface BarangMasukFormData {
  nomor_barang: string;
  nama_barang: string;
  merk_produk: string;
  harga_barang: string;
  tahun_pembelian: string;
  jumlah_barang: string;
  kategori_id: string;
  tanggal_masuk: string;
  keterangan: string;
}

interface BarangMasukFormProps {
  onSubmit: (formData: BarangMasukFormData) => void | Promise<void>;
  editingItem: BarangMasukItem | null;
  stokBarang: StokBarangItem[];
  kategoriBarang: KategoriItem[];
  onClose: () => void;
}

const createEmptyForm = (): BarangMasukFormData => ({
  nomor_barang: '',
  nama_barang: '',
  merk_produk: '',
  harga_barang: '',
  tahun_pembelian: '',
  jumlah_barang: '',
  kategori_id: '',
  tanggal_masuk: new Date().toISOString().split('T')[0],
  keterangan: '',
});

const BarangMasukForm = ({
  onSubmit,
  editingItem,
  stokBarang,
  kategoriBarang,
  onClose,
}: BarangMasukFormProps) => {
  const [formData, setFormData] = useState<BarangMasukFormData>(createEmptyForm);
  const [isNomorBarangFound, setIsNomorBarangFound] = useState(false);

  const resetForm = () => {
    setFormData(createEmptyForm());
    setIsNomorBarangFound(false);
  };

  useEffect(() => {
    if (editingItem) {
      setFormData({
        nomor_barang: editingItem.nomor_barang,
        nama_barang: editingItem.nama_barang,
        merk_produk: editingItem.merk_produk,
        harga_barang: editingItem.harga_barang.toString(),
        tahun_pembelian: editingItem.tahun_pembelian.toString(),
        jumlah_barang: editingItem.jumlah_barang.toString(),
        kategori_id: editingItem.kategori_id,
        tanggal_masuk: editingItem.tanggal_masuk
          ? new Date(editingItem.tanggal_masuk).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        keterangan: editingItem.keterangan || '',
      });
      setIsNomorBarangFound(true);
    } else {
      resetForm();
    }
  }, [editingItem]);

  const applyNomorBarang = (nomor: string) => {
    setFormData((prev) => ({ ...prev, nomor_barang: nomor }));

    if (nomor) {
      const existingStok = stokBarang.find((stok) => stok.nomor_barang === nomor);
      if (existingStok) {
        setFormData((prev) => ({
          ...prev,
          nomor_barang: nomor,
          nama_barang: existingStok.nama_barang,
          merk_produk: existingStok.merk_produk,
          kategori_id: existingStok.kategori_id,
          harga_barang: existingStok.harga_barang.toString(),
          tahun_pembelian: existingStok.tahun_pembelian.toString(),
        }));
        setIsNomorBarangFound(true);
      } else {
        setIsNomorBarangFound(false);
        if (!editingItem) {
          setFormData((prev) => ({
            ...prev,
            nomor_barang: nomor,
            nama_barang: '',
            merk_produk: '',
            kategori_id: '',
            harga_barang: '',
            tahun_pembelian: '',
          }));
        }
      }
    } else {
      setIsNomorBarangFound(false);
      if (!editingItem) {
        resetForm();
      }
    }
  };

  const handleNomorBarangChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    applyNomorBarang(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void onSubmit(formData);
  };

  return (
    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>{editingItem ? 'Edit Barang Masuk' : 'Tambah Barang Masuk'}</DialogTitle>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="nomor_barang">Nomor Barang</Label>
            <div className="relative">
              <Input
                id="nomor_barang"
                value={formData.nomor_barang}
                onChange={handleNomorBarangChange}
                required
                disabled={!!editingItem}
                className="pr-10"
                placeholder="Ketik atau scan barcode"
              />
              <BarcodeScanButton
                onScan={applyNomorBarang}
                disabled={!!editingItem}
                className="absolute right-1.5 top-1/2 -translate-y-1/2"
                title="Scan Barcode Nomor Barang"
              />
            </div>
            {!isNomorBarangFound && formData.nomor_barang && !editingItem && (
              <p className="text-xs text-yellow-600">Nomor barang baru, silakan lengkapi data.</p>
            )}
            {isNomorBarangFound && formData.nomor_barang && !editingItem && (
              <p className="text-xs text-green-600">Nomor barang ditemukan, data terisi otomatis.</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="nama_barang">Nama Barang</Label>
            <Input
              id="nama_barang"
              value={formData.nama_barang}
              onChange={(e) => setFormData((prev) => ({ ...prev, nama_barang: e.target.value }))}
              required
              disabled={isNomorBarangFound && !editingItem}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="merk_produk">Merk Produk</Label>
            <Input
              id="merk_produk"
              value={formData.merk_produk}
              onChange={(e) => setFormData((prev) => ({ ...prev, merk_produk: e.target.value }))}
              required
              disabled={isNomorBarangFound && !editingItem}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="harga_barang">Harga Barang</Label>
            <Input
              id="harga_barang"
              type="number"
              value={formData.harga_barang}
              onChange={(e) => setFormData((prev) => ({ ...prev, harga_barang: e.target.value }))}
              required
              disabled={isNomorBarangFound && !editingItem}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tahun_pembelian">Tahun Pembelian</Label>
            <Input
              id="tahun_pembelian"
              type="number"
              value={formData.tahun_pembelian}
              onChange={(e) => setFormData((prev) => ({ ...prev, tahun_pembelian: e.target.value }))}
              required
              disabled={isNomorBarangFound && !editingItem}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="jumlah_barang">Jumlah Barang</Label>
            <Input
              id="jumlah_barang"
              type="number"
              value={formData.jumlah_barang}
              onChange={(e) => setFormData((prev) => ({ ...prev, jumlah_barang: e.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tanggal_masuk">Tanggal Masuk</Label>
            <Input
              id="tanggal_masuk"
              type="date"
              value={formData.tanggal_masuk}
              onChange={(e) => setFormData((prev) => ({ ...prev, tanggal_masuk: e.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="kategori_id">Kategori Barang</Label>
            <Select
              value={formData.kategori_id}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, kategori_id: value }))}
              disabled={isNomorBarangFound && !editingItem}
            >
              <SelectTrigger>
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
            <Label htmlFor="keterangan">Keterangan (Opsional)</Label>
            <Textarea
              id="keterangan"
              value={formData.keterangan}
              onChange={(e) => setFormData((prev) => ({ ...prev, keterangan: e.target.value }))}
              placeholder="Contoh: Barang hibah dari dinas pendidikan"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" className="btn-primary">
            {editingItem ? 'Perbarui' : 'Simpan'}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
};

export default BarangMasukForm;
