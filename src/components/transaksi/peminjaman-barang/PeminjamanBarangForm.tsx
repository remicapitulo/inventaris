import React, { useState, useEffect } from 'react';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/use-toast';
import type {
  AnggotaItem,
  KategoriItem,
  PeminjamanItem,
  StokBarangItem,
} from '@/contexts/DataContext';
import { BarcodeScanButton } from '@/components/BarcodeScanner';

export interface PeminjamanFormData {
  anggota_id: string;
  nomor_barang: string;
  nama_barang: string;
  merk_produk: string;
  harga_barang: string;
  tahun_pembelian: string;
  jumlah_barang: string;
  alasan_keterangan: string;
  tanggal_peminjaman: string;
  kategori_id: string;
  stok_barang_id: string | null;
  dikembalikan: boolean;
}

interface PeminjamanBarangFormProps {
  onSubmit: (
    formData: PeminjamanFormData,
    foundStokItem: StokBarangItem | null
  ) => void | Promise<void>;
  editingItem: PeminjamanItem | null;
  stokBarang: StokBarangItem[];
  anggota: AnggotaItem[];
  kategoriBarang: KategoriItem[];
  onClose: () => void;
  peminjamanBarang: PeminjamanItem[];
}

const createEmptyForm = (): PeminjamanFormData => ({
  anggota_id: '',
  nomor_barang: '',
  nama_barang: '',
  merk_produk: '',
  harga_barang: '',
  tahun_pembelian: '',
  jumlah_barang: '',
  alasan_keterangan: '',
  tanggal_peminjaman: new Date().toISOString().split('T')[0],
  kategori_id: '',
  stok_barang_id: null,
  dikembalikan: false,
});

const PeminjamanBarangForm = ({
  onSubmit,
  editingItem,
  stokBarang,
  anggota,
  kategoriBarang,
  onClose,
  peminjamanBarang,
}: PeminjamanBarangFormProps) => {
  const [formData, setFormData] = useState<PeminjamanFormData>(createEmptyForm);
  const [isNomorBarangFound, setIsNomorBarangFound] = useState(false);
  const [foundStokItem, setFoundStokItem] = useState<StokBarangItem | null>(null);

  const resetForm = () => {
    setFormData(createEmptyForm());
    setIsNomorBarangFound(false);
    setFoundStokItem(null);
  };

  useEffect(() => {
    if (editingItem) {
      const originalItem = peminjamanBarang.find((p) => p.id === editingItem.id) || editingItem;
      setFormData({
        anggota_id: originalItem.anggota_id,
        nomor_barang: originalItem.nomor_barang,
        nama_barang: originalItem.nama_barang,
        merk_produk: originalItem.merk_produk,
        harga_barang: originalItem.harga_barang.toString(),
        tahun_pembelian: originalItem.tahun_pembelian.toString(),
        jumlah_barang: originalItem.jumlah_barang.toString(),
        alasan_keterangan: originalItem.alasan_keterangan,
        kategori_id: originalItem.kategori_id,
        stok_barang_id: originalItem.stok_barang_id ?? null,
        dikembalikan: Boolean(originalItem.dikembalikan),
        tanggal_peminjaman: originalItem.tanggal_peminjaman
          ? new Date(originalItem.tanggal_peminjaman).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
      });
      const stok = stokBarang.find((s) => s.nomor_barang === originalItem.nomor_barang) || null;
      setFoundStokItem(stok);
      setIsNomorBarangFound(!!stok);
    } else {
      resetForm();
    }
  }, [editingItem, peminjamanBarang, stokBarang]);

  const applyNomorBarang = (nomor: string) => {
    setFormData((prev) => ({ ...prev, nomor_barang: nomor }));

    if (nomor) {
      const existingStok = stokBarang.find((stok) => stok.nomor_barang === nomor);
      if (existingStok) {
        if (parseInt(String(existingStok.jumlah_sisa), 10) > 0) {
          setFormData((prev) => ({
            ...prev,
            nomor_barang: nomor,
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
          toast({ title: 'Info', description: 'Stok barang habis.', variant: 'default' });
          setIsNomorBarangFound(false);
          setFoundStokItem(null);
        }
      } else {
        setIsNomorBarangFound(false);
        setFoundStokItem(null);
        if (!editingItem) {
          setFormData((prev) => ({
            ...prev,
            nomor_barang: nomor,
            nama_barang: '',
            merk_produk: '',
            kategori_id: '',
            harga_barang: '',
            tahun_pembelian: '',
            stok_barang_id: null,
          }));
        }
      }
    } else {
      setIsNomorBarangFound(false);
      setFoundStokItem(null);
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
    if (!isNomorBarangFound) {
      toast({
        title: 'Error',
        description: 'Nomor barang tidak ditemukan atau stok habis.',
        variant: 'destructive',
      });
      return;
    }
    void onSubmit(formData, foundStokItem);
  };

  return (
    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>
          {editingItem ? 'Edit Peminjaman Barang' : 'Tambah Peminjaman Barang'}
        </DialogTitle>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="anggota_id">Nama Peminjam</Label>
            <Select
              value={formData.anggota_id}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, anggota_id: value }))}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih peminjam" />
              </SelectTrigger>
              <SelectContent>
                {anggota.map((ang) => (
                  <SelectItem key={ang.id} value={ang.id}>
                    {ang.nama} ({ang.jabatan})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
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
              <p className="text-xs text-red-600">Nomor barang tidak ditemukan / stok habis.</p>
            )}
            {isNomorBarangFound && !editingItem && (
              <p className="text-xs text-green-600">
                Barang ditemukan. Sisa: {foundStokItem?.jumlah_sisa ?? 'N/A'}
              </p>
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
            <Label htmlFor="tanggal_peminjaman">Tanggal Peminjaman</Label>
            <Input
              id="tanggal_peminjaman"
              type="date"
              value={formData.tanggal_peminjaman}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, tanggal_peminjaman: e.target.value }))
              }
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="kategori_id_display">Kategori Barang</Label>
            <Input
              id="kategori_id_display"
              value={kategoriBarang.find((k) => k.id === formData.kategori_id)?.nama_kategori || ''}
              readOnly
              className="bg-gray-100"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="alasan_keterangan">Alasan/Keterangan</Label>
            <Textarea
              id="alasan_keterangan"
              value={formData.alasan_keterangan}
              onChange={(e) => setFormData((prev) => ({ ...prev, alasan_keterangan: e.target.value }))}
              required
            />
          </div>
          {editingItem && (
            <div className="space-y-2 flex items-center">
              <input
                type="checkbox"
                id="dikembalikan"
                checked={formData.dikembalikan}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, dikembalikan: e.target.checked }))
                }
                className="w-4 h-4 mr-2"
              />
              <Label htmlFor="dikembalikan">Sudah Dikembalikan</Label>
            </div>
          )}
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

export default PeminjamanBarangForm;
