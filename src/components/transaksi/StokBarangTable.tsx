import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Edit, Trash2 } from 'lucide-react';
import type { KategoriItem, StokBarangItem } from '@/contexts/DataContext';

interface StokBarangTableProps {
  data: StokBarangItem[];
  onEdit: (item: StokBarangItem) => void;
  onDelete: (id: string) => void;
  kategoriBarang: KategoriItem[];
  getTanggalPinjamTerakhir: (nomorBarang: string) => string;
}

const StokBarangTable = ({
  data,
  onEdit,
  onDelete,
  kategoriBarang,
  getTanggalPinjamTerakhir,
}: StokBarangTableProps) => {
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
            <th className="text-left p-3 font-semibold text-gray-700">Jumlah Total</th>
            <th className="text-left p-3 font-semibold text-gray-700">Sisa</th>
            <th className="text-left p-3 font-semibold text-gray-700">Kategori</th>
            <th className="text-left p-3 font-semibold text-gray-700">Tgl Pinjam Terakhir</th>
            <th className="text-left p-3 font-semibold text-gray-700">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((item, index) => {
              const kategori = kategoriBarang.find((k) => k.id === item.kategori_id);
              const sisa = parseInt(String(item.jumlah_sisa), 10);
              const badgeClass =
                sisa === 0
                  ? 'bg-gray-100 text-gray-700'
                  : sisa <= 5
                    ? 'bg-red-100 text-red-700'
                    : 'bg-green-100 text-green-700';

              return (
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
                  <td className="p-3 text-sm">{item.jumlah_seluruh}</td>
                  <td className="p-3 text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${badgeClass}`}>
                      {item.jumlah_sisa}
                    </span>
                  </td>
                  <td className="p-3 text-sm">{kategori ? kategori.nama_kategori : 'N/A'}</td>
                  <td className="p-3 text-sm">{getTanggalPinjamTerakhir(item.nomor_barang)}</td>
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
              );
            })
          ) : (
            <tr>
              <td colSpan={10} className="text-center p-8 text-gray-500">
                Tidak ada data stok barang
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default StokBarangTable;
