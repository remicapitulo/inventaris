import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Filter, Layers, Printer, Search } from 'lucide-react';
import { PageMeta } from '@/components/PageMeta';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useData } from '@/contexts/DataContext';
import { generatePdf, printReport } from '@/lib/reportUtils';
import { BarcodeScanButton } from '@/components/BarcodeScanner';

const LaporanStok = () => {
  const { stokBarang, kategoriBarang, settings } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTanggalMulai, setFilterTanggalMulai] = useState('');
  const [filterTanggalAkhir, setFilterTanggalAkhir] = useState('');

  const filteredData = useMemo(() => {
    return stokBarang
      .map((item) => {
        const kategori = kategoriBarang.find((k) => k.id === item.kategori_id);
        return { ...item, nama_kategori: kategori ? kategori.nama_kategori : 'N/A' };
      })
      .filter((item) => {
        let tanggalMatch = true;
        if (filterTanggalMulai && filterTanggalAkhir && item.created_at) {
          const itemDate = new Date(item.created_at);
          tanggalMatch =
            itemDate >= new Date(filterTanggalMulai) && itemDate <= new Date(filterTanggalAkhir);
        } else if (filterTanggalMulai && item.created_at) {
          tanggalMatch = new Date(item.created_at) >= new Date(filterTanggalMulai);
        } else if (filterTanggalAkhir && item.created_at) {
          tanggalMatch = new Date(item.created_at) <= new Date(filterTanggalAkhir);
        }

        const searchLower = searchTerm.toLowerCase();
        const searchMatch =
          !searchTerm ||
          item.nomor_barang.toLowerCase().includes(searchLower) ||
          item.nama_barang.toLowerCase().includes(searchLower) ||
          item.merk_produk.toLowerCase().includes(searchLower) ||
          item.nama_kategori.toLowerCase().includes(searchLower);

        return tanggalMatch && searchMatch;
      });
  }, [stokBarang, kategoriBarang, searchTerm, filterTanggalMulai, filterTanggalAkhir]);

  const handleExportPDF = () => {
    const title = 'Laporan Stok Barang';
    const headers = [
      'No',
      'No. Barang',
      'Nama Barang',
      'Merk',
      'Harga',
      'Tahun Beli',
      'Jumlah Total',
      'Sisa',
      'Kategori',
      'Nilai Total',
    ];
    const dataRows = filteredData.map((item, index) => [
      index + 1,
      item.nomor_barang,
      item.nama_barang,
      item.merk_produk,
      `Rp ${parseFloat(String(item.harga_barang)).toLocaleString()}`,
      item.tahun_pembelian,
      item.jumlah_seluruh,
      item.jumlah_sisa,
      item.nama_kategori,
      `Rp ${(parseFloat(String(item.harga_barang)) * parseInt(String(item.jumlah_seluruh), 10)).toLocaleString()}`,
    ]);
    void generatePdf(title, headers, dataRows, settings);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilterTanggalMulai('');
    setFilterTanggalAkhir('');
  };

  const totalNilaiInventaris = filteredData.reduce(
    (total, item) =>
      total + parseFloat(String(item.harga_barang)) * parseInt(String(item.jumlah_seluruh), 10),
    0
  );
  const totalBarang = filteredData.reduce(
    (total, item) => total + parseInt(String(item.jumlah_seluruh), 10),
    0
  );
  const totalSisa = filteredData.reduce(
    (total, item) => total + parseInt(String(item.jumlah_sisa), 10),
    0
  );

  return (
    <>
      <PageMeta
        title="Laporan Stok Barang - SIMINSA"
        description="Laporan lengkap stok barang inventaris sekolah"
      />

      <div className="space-y-6">
        <div className="no-print">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl font-bold text-gray-800">Laporan Stok Barang</h1>
            <p className="text-gray-600 mt-2">Laporan lengkap stok barang inventaris sekolah</p>
          </motion.div>

          <Card className="card-shadow mt-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Filter className="w-5 h-5 text-blue-600" />
                <span>Filter Laporan</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2 md:col-span-1">
                  <Label htmlFor="search">Kata Kunci</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      id="search"
                      placeholder="Cari barang, merk, kategori..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-10"
                    />
                    <BarcodeScanButton
                      onScan={(code) => setSearchTerm(code)}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2"
                      title="Scan Barcode untuk Pencarian"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tanggalMulai">Tanggal Mulai</Label>
                  <Input
                    id="tanggalMulai"
                    type="date"
                    value={filterTanggalMulai}
                    onChange={(e) => setFilterTanggalMulai(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tanggalAkhir">Tanggal Akhir</Label>
                  <Input
                    id="tanggalAkhir"
                    type="date"
                    value={filterTanggalAkhir}
                    onChange={(e) => setFilterTanggalAkhir(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>&nbsp;</Label>
                  <div className="flex space-x-2">
                    <Button variant="outline" onClick={resetFilters} className="flex-1">
                      Reset
                    </Button>
                    <Button onClick={handleExportPDF} className="btn-primary flex-1">
                      <Download className="w-4 h-4 mr-2" />
                      PDF
                    </Button>
                    <Button
                      onClick={() => printReport(settings)}
                      variant="outline"
                      className="flex-1"
                    >
                      <Printer className="w-4 h-4 mr-2" />
                      Cetak
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            <Card className="card-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Item</p>
                    <p className="text-3xl font-bold text-blue-600">{totalBarang}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Layers className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Sisa Stok</p>
                    <p className="text-3xl font-bold text-green-600">{totalSisa}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Layers className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Nilai Total</p>
                    <p className="text-2xl font-bold text-purple-600">
                      Rp {totalNilaiInventaris.toLocaleString()}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="printable-area">
          <Card className="card-shadow">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center space-x-2">
                  <Layers className="w-5 h-5 text-blue-600" />
                  <span>Data Stok Barang</span>
                </CardTitle>
                <div className="text-sm text-gray-600 no-print">
                  Menampilkan {filteredData.length} dari {stokBarang.length} data
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left p-3 font-semibold text-gray-700">No</th>
                      <th className="text-left p-3 font-semibold text-gray-700">No. Barang</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Nama Barang</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Merk</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Harga</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Tahun Beli</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Jumlah Total</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Sisa</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Kategori</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Nilai Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length > 0 ? (
                      filteredData.map((item, index) => {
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
                            <td className="p-3 text-sm">{index + 1}</td>
                            <td className="p-3 text-sm">{item.nomor_barang}</td>
                            <td className="p-3 text-sm font-medium">{item.nama_barang}</td>
                            <td className="p-3 text-sm">{item.merk_produk}</td>
                            <td className="p-3 text-sm">
                              Rp {parseFloat(String(item.harga_barang)).toLocaleString()}
                            </td>
                            <td className="p-3 text-sm">{item.tahun_pembelian}</td>
                            <td className="p-3 text-sm">{item.jumlah_seluruh}</td>
                            <td className="p-3 text-sm">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${badgeClass}`}
                              >
                                {item.jumlah_sisa}
                              </span>
                            </td>
                            <td className="p-3 text-sm">{item.nama_kategori}</td>
                            <td className="p-3 text-sm font-medium">
                              Rp{' '}
                              {(
                                parseFloat(String(item.harga_barang)) *
                                parseInt(String(item.jumlah_seluruh), 10)
                              ).toLocaleString()}
                            </td>
                          </motion.tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={10} className="text-center p-8 text-gray-500">
                          Tidak ada data yang sesuai dengan filter
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default LaporanStok;
