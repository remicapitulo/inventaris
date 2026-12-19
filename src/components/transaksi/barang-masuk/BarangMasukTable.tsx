import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Edit, Trash2 } from 'lucide-react';
import type { BarangMasukItem } from '@/contexts/DataContext';

interface BarangMasukTableProps {
  data: BarangMasukItem[];
  onEdit: (item: BarangMasukItem) => void;
  onDelete: (id: string) => void;
}

const BarangMasukTable = ({ data, onEdit, onDelete }: BarangMasukTableProps) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left p-3 font-semibold text-gray-700">No. Barang</th>
            <th className="text-left p-3 font-semibold text-gray-700">Nama Barang</th>
            <th className="text-left p-3 font-semibold text-gray-700">Merk</th>
            <th className="text-left p-3 font-semibold text-gray-700">Harga</th>
            <th className="text-left p-3 font-semibold text-gray-700">Tahun Beli</th>
            <th className="text-left p-3 font-semibold text-gray-700">Jumlah</th>
            <th className="text-left p-3 font-semibold text-gray-700">Tanggal Masuk</th>
            <th className="text-left p-3 font-semibold text-gray-700">Kategori</th>
            <th className="text-left p-3 font-semibold text-gray-700">Keterangan</th>
            <th className="text-left p-3 font-semibold text-gray-700">Pengguna</th>
            <th className="text-left p-3 font-semibold text-gray-700">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((item, index) => (
              <motion.tr
                key={item.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.05 }}
                className="border-b border-gray-100 table-hover"
              >
                <td className="p-3 text-sm">{item.nomor_barang}</td>
                <td className="p-3 text-sm font-medium">{item.nama_barang}</td>
                <td className="p-3 text-sm">{item.merk_produk}</td>
                <td className="p-3 text-sm">
                  Rp {parseInt(String(item.harga_barang), 10).toLocaleString()}
                </td>
                <td className="p-3 text-sm">{item.tahun_pembelian}</td>
                <td className="p-3 text-sm">{item.jumlah_barang}</td>
                <td className="p-3 text-sm">
                  {new Date(item.tanggal_masuk).toLocaleDateString('id-ID')}
                </td>
                <td className="p-3 text-sm">
                  {item.kategori_barang ? item.kategori_barang.nama_kategori : 'N/A'}
                </td>
                <td className="p-3 text-sm truncate max-w-xs">{item.keterangan || '-'}</td>
                <td className="p-3 text-sm">{item.nama_pengguna}</td>
                <td className="p-3">
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline" onClick={() => onEdit(item)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onDelete(item.id)}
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
              <td colSpan={11} className="text-center p-8 text-gray-500">
                Belum ada data barang masuk
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default BarangMasukTable;
