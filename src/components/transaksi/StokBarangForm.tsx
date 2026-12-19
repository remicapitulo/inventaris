import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { KategoriItem, StokBarangItem } from '@/contexts/DataContext';
import { BarcodeScanButton } from '@/components/BarcodeScanner';

export interface StokBarangFormData {
  nomor_barang: string;
  nama_barang: string;
  merk_produk: string;
  harga_barang: string;
  tahun_pembelian: string;
  jumlah_seluruh: string;
  jumlah_sisa: string;
  kategori_id: string;
}

interface StokBarangFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: StokBarangFormData) => void | Promise<void>;
  editingItem: StokBarangItem | null;
  kategoriOptions: KategoriItem[];
}

const emptyForm: StokBarangFormData = {
  nomor_barang: '',
  nama_barang: '',
  merk_produk: '',
  harga_barang: '',
  tahun_pembelian: '',
  jumlah_seluruh: '',
  jumlah_sisa: '',
  kategori_id: '',
};

const StokBarangForm = ({
  isOpen,
  onClose,
  onSubmit,
  editingItem,
  kategoriOptions,
}: StokBarangFormProps) => {
  const [formData, setFormData] = useState<StokBarangFormData>(emptyForm);

  useEffect(() => {
    if (editingItem) {
      setFormData({
        nomor_barang: editingItem.nomor_barang || '',
        nama_barang: editingItem.nama_barang || '',
        merk_produk: editingItem.merk_produk || '',
        harga_barang: editingItem.harga_barang?.toString() ?? '',
        tahun_pembelian: editingItem.tahun_pembelian?.toString() ?? '',
        jumlah_seluruh: editingItem.jumlah_seluruh?.toString() ?? '',
        jumlah_sisa: editingItem.jumlah_sisa?.toString() ?? '',
        kategori_id: editingItem.kategori_id || '',
      });
    } else {
      setFormData(emptyForm);
    }
  }, [editingItem, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void onSubmit(formData);
    if (!editingItem) {
      setFormData(emptyForm);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editingItem ? 'Edit Stok Barang' : 'Tambah Stok Barang'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nomor_barang">Nomor Barang</Label>
              <div className="relative">
                <Input
                  id="nomor_barang"
                  value={formData.nomor_barang}
                  onChange={handleChange}
                  required
                  className="pr-10"
                  placeholder="Ketik atau scan barcode"
                />
                <BarcodeScanButton
                  onScan={(code) => setFormData((prev) => ({ ...prev, nomor_barang: code }))}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2"
                  title="Scan Barcode Nomor Barang"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="nama_barang">Nama Barang</Label>
              <Input
                id="nama_barang"
                value={formData.nama_barang}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="merk_produk">Merk Produk</Label>
              <Input
                id="merk_produk"
                value={formData.merk_produk}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="harga_barang">Harga Barang</Label>
              <Input
                id="harga_barang"
                type="number"
                value={formData.harga_barang}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tahun_pembelian">Tahun Pembelian</Label>
              <Input
                id="tahun_pembelian"
                type="number"
                value={formData.tahun_pembelian}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="jumlah_seluruh">Jumlah Seluruh Barang</Label>
              <Input
                id="jumlah_seluruh"
                type="number"
                value={formData.jumlah_seluruh}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="jumlah_sisa">Jumlah Sisa Barang</Label>
              <Input
                id="jumlah_sisa"
                type="number"
                value={formData.jumlah_sisa}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="kategori_id">Kategori Barang</Label>
              <Select
                value={formData.kategori_id}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, kategori_id: value }))}
                name="kategori_id"
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {kategoriOptions.map((kategori) => (
                    <SelectItem key={kategori.id} value={kategori.id}>
                      {kategori.nama_kategori}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
    </Dialog>
  );
};

export default StokBarangForm;
