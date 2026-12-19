import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Filter, ArrowRightLeft, Printer, Search } from 'lucide-react';
import { PageMeta } from '@/components/PageMeta';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useData } from '@/contexts/DataContext';
import { generatePdf, printReport } from '@/lib/reportUtils';
import { BarcodeScanButton } from '@/components/BarcodeScanner';

const LaporanPeminjaman = () => {
  const { peminjamanBarang, anggota, kategoriBarang, settings } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTanggalMulai, setFilterTanggalMulai] = useState('');
  const [filterTanggalAkhir, setFilterTanggalAkhir] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredData = useMemo(() => {
    return peminjamanBarang
      .map((item) => {
        const peminjam = anggota.find((a) => a.id === item.anggota_id);
        const kategori = kategoriBarang.find((k) => k.id === item.kategori_id);
        return {
          ...item,
          namaPeminjam: peminjam ? peminjam.nama : 'N/A',
          nama_kategori: kategori ? kategori.nama_kategori : 'N/A',
        };
      })
      .filter((item) => {
        let tanggalMatch = true;
        if (filterTanggalMulai && filterTanggalAkhir) {
          const itemDate = new Date(item.tanggal_peminjaman);
          tanggalMatch =
            itemDate >= new Date(filterTanggalMulai) && itemDate <= new Date(filterTanggalAkhir);
        } else if (filterTanggalMulai) {
          tanggalMatch = new Date(item.tanggal_peminjaman) >= new Date(filterTanggalMulai);
        } else if (filterTanggalAkhir) {
          tanggalMatch = new Date(item.tanggal_peminjaman) <= new Date(filterTanggalAkhir);
        }

        let statusMatch = true;
        if (filterStatus === 'Dipinjam') statusMatch = !item.dikembalikan;
        else if (filterStatus === 'Dikembalikan') statusMatch = item.dikembalikan;

        const searchLower = searchTerm.toLowerCase();
        const searchMatch =
          !searchTerm ||
          item.nomor_barang.toLowerCase().includes(searchLower) ||
          item.nama_barang.toLowerCase().includes(searchLower) ||
          item.namaPeminjam.toLowerCase().includes(searchLower) ||
          item.nama_kategori.toLowerCase().includes(searchLower) ||
          (item.alasan_keterangan && item.alasan_keterangan.toLowerCase().includes(searchLower));

        return tanggalMatch && statusMatch && searchMatch;
      });
  }, [
    peminjamanBarang,
    anggota,
    kategoriBarang,
    searchTerm,
    filterTanggalMulai,
    filterTanggalAkhir,
    filterStatus,
  ]);

  const handleExportPDF = () => {
    const title = 'Laporan Peminjaman Barang';
    const headers = [
      'No',
      'Peminjam',
      'No. Barang',
      'Nama Barang',
      'Merk',
      'Harga',
      'Jumlah',
      'Tgl Pinjam',
      'Alasan',
      'Kategori',
      'Status',
      'Nilai Total',
    ];
    const dataRows = filteredData.map((item, index) => [
      index + 1,
      item.namaPeminjam,
      item.nomor_barang,
      item.nama_barang,
      item.merk_produk,
      `Rp ${parseFloat(String(item.harga_barang)).toLocaleString()}`,
      item.jumlah_barang,
      new Date(item.tanggal_peminjaman).toLocaleDateString('id-ID'),
      item.alasan_keterangan,
      item.nama_kategori,
      item.dikembalikan ? 'Dikembalikan' : 'Dipinjam',
      `Rp ${(parseFloat(String(item.harga_barang)) * parseInt(String(item.jumlah_barang), 10)).toLocaleString()}`,
    ]);
    void generatePdf(title, headers, dataRows, settings);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilterTanggalMulai('');
    setFilterTanggalAkhir('');
    setFilterStatus('all');
  };

  const totalNilaiPeminjaman = filteredData.reduce(
    (total, item) =>
      total + parseFloat(String(item.harga_barang)) * parseInt(String(item.jumlah_barang), 10),
    0
  );
  const totalBarangDipinjam = filteredData.reduce(
    (total, item) => total + parseInt(String(item.jumlah_barang), 10),
    0
  );
  const totalAktif = filteredData.filter((item) => !item.dikembalikan).length;
  const totalSelesai = filteredData.filter((item) => item.dikembalikan).length;

  return (
    <>
      <PageMeta
        title="Laporan Peminjaman - SIMINSA"
        description="Laporan lengkap peminjaman barang inventaris sekolah"
      />

      <div className="space-y-6">
        <div className="no-print">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl font-bold text-gray-800">Laporan Peminjaman</h1>
            <p className="text-gray-600 mt-2">Laporan lengkap peminjaman barang inventaris sekolah</p>
          </motion.div>

          <Card className="card-shadow mt-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Filter className="w-5 h-5 text-blue-600" />
                <span>Filter Laporan</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="search">Kata Kunci</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      id="search"
                      placeholder="Cari barang, peminjam, alasan..."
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
                  <Label htmlFor="status">Status</Label>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Status</SelectItem>
                      <SelectItem value="Dipinjam">Dipinjam</SelectItem>
                      <SelectItem value="Dikembalikan">Dikembalikan</SelectItem>
                    </SelectContent>
                  </Select>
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

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
            <Card className="card-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Peminjaman</p>
                    <p className="text-3xl font-bold text-blue-600">{totalBarangDipinjam}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <ArrowRightLeft className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Peminjaman Aktif</p>
                    <p className="text-3xl font-bold text-orange-600">{totalAktif}</p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Sudah Dikembalikan</p>
                    <p className="text-3xl font-bold text-green-600">{totalSelesai}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-green-600" />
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
                      Rp {totalNilaiPeminjaman.toLocaleString()}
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
                  <ArrowRightLeft className="w-5 h-5 text-blue-600" />
                  <span>Data Peminjaman Barang</span>
                </CardTitle>
                <div className="text-sm text-gray-600 no-print">
                  Menampilkan {filteredData.length} dari {peminjamanBarang.length} data
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left p-3 font-semibold text-gray-700">No</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Peminjam</th>
                      <th className="text-left p-3 font-semibold text-gray-700">No. Barang</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Nama Barang</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Merk</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Harga</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Jumlah</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Tgl Pinjam</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Alasan</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Kategori</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Status</th>
                      <th className="text-left p-3 font-semibold text-gray-700">Nilai Total</th>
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
                          <td className="p-3 text-sm">{index + 1}</td>
                          <td className="p-3 text-sm font-medium">{item.namaPeminjam}</td>
                          <td className="p-3 text-sm">{item.nomor_barang}</td>
                          <td className="p-3 text-sm">{item.nama_barang}</td>
                          <td className="p-3 text-sm">{item.merk_produk}</td>
                          <td className="p-3 text-sm">
                            Rp {parseFloat(String(item.harga_barang)).toLocaleString()}
                          </td>
                          <td className="p-3 text-sm">{item.jumlah_barang}</td>
                          <td className="p-3 text-sm">
                            {new Date(item.tanggal_peminjaman).toLocaleDateString('id-ID')}
                          </td>
                          <td className="p-3 text-sm">{item.alasan_keterangan}</td>
                          <td className="p-3 text-sm">{item.nama_kategori}</td>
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
                          <td className="p-3 text-sm font-medium">
                            Rp{' '}
                            {(
                              parseFloat(String(item.harga_barang)) *
                              parseInt(String(item.jumlah_barang), 10)
                            ).toLocaleString()}
                          </td>
                        </motion.tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={12} className="text-center p-8 text-gray-500">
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

export default LaporanPeminjaman;
