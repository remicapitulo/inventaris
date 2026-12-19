import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Edit, Trash2 } from 'lucide-react';
import type { AnggotaItem, KategoriItem, PeminjamanItem } from '@/contexts/DataContext';

interface PeminjamanBarangTableProps {
  data: PeminjamanItem[];
  anggota: AnggotaItem[];
  kategoriBarang: KategoriItem[];
  onEdit: (item: PeminjamanItem) => void;
  onDelete: (item: PeminjamanItem) => void;
}

const PeminjamanBarangTable = ({
  data,
  anggota,
  kategoriBarang,
  onEdit,
  onDelete,
}: PeminjamanBarangTableProps) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left p-3 font-semibold text-gray-700">Nama Peminjam</th>
            <th className="text-left p-3 font-semibold text-gray-700">No. Barang</th>
            <th className="text-left p-3 font-semibold text-gray-700">Nama Barang</th>
            <th className="text-left p-3 font-semibold text-gray-700">Merk</th>
            <th className="text-left p-3 font-semibold text-gray-700">Jumlah</th>
            <th className="text-left p-3 font-semibold text-gray-700">Tgl Pinjam</th>
            <th className="text-left p-3 font-semibold text-gray-700">Kategori</th>
            <th className="text-left p-3 font-semibold text-gray-700">Status</th>
            <th className="text-left p-3 font-semibold text-gray-700">Pengguna</th>
            <th className="text-left p-3 font-semibold text-gray-700">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((item, index) => {
              const peminjam = anggota.find((a) => a.id === item.anggota_id);
              const kategori = kategoriBarang.find((k) => k.id === item.kategori_id);
              return (
                <motion.tr
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b border-gray-100 table-hover"
                >
                  <td className="p-3 text-sm font-medium">{peminjam ? peminjam.nama : 'N/A'}</td>
                  <td className="p-3 text-sm">{item.nomor_barang}</td>
                  <td className="p-3 text-sm">{item.nama_barang}</td>
                  <td className="p-3 text-sm">{item.merk_produk}</td>
                  <td className="p-3 text-sm">{item.jumlah_barang}</td>
                  <td className="p-3 text-sm">
                    {new Date(item.tanggal_peminjaman).toLocaleDateString('id-ID')}
                  </td>
                  <td className="p-3 text-sm">{kategori ? kategori.nama_kategori : 'N/A'}</td>
                  <td className="p-3 text-sm">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.dikembalikan
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {item.dikembalikan ? 'Dikembalikan' : 'Dipinjam'}
                    </span>
                  </td>
                  <td className="p-3 text-sm">{item.nama_pengguna}</td>
                  <td className="p-3">
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onEdit(item)}
                        disabled={item.dikembalikan}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onDelete(item)}
                        className="text-red-600 hover:text-red-700"
                        disabled={item.dikembalikan}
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
              <td colSpan={10} className="text-center p-8 text-gray-500">
                Belum ada data peminjaman
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PeminjamanBarangTable;
