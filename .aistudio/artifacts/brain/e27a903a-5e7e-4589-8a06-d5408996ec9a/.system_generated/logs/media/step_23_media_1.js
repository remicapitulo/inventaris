import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { Package, TrendingUp, TrendingDown, Users, AlertTriangle, ArrowUpCircle, ArrowDownCircle, ArrowRightLeft, RotateCcw, History } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useData } from '@/contexts/DataContext';

const Dashboard = () => {
  const { stokBarang, barangMasuk, barangKeluar, peminjamanBarang, pengembalianBarang, anggota, loading } = useData();

  const stats = useMemo(() => {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    const barangMasukBulanIni = barangMasuk.filter(item => {
      const itemDate = new Date(item.tanggal_masuk);
      return itemDate.getMonth() === currentMonth && itemDate.getFullYear() === currentYear;
    }).reduce((sum, item) => sum + item.jumlah_barang, 0);

    const barangKeluarBulanIni = barangKeluar.filter(item => {
      const itemDate = new Date(item.tanggal_keluar);
      return itemDate.getMonth() === currentMonth && itemDate.getFullYear() === currentYear;
    }).reduce((sum, item) => sum + item.jumlah_barang, 0);

    return [
      {
        title: 'Total Stok Barang',
        value: stokBarang.reduce((sum, item) => sum + item.jumlah_sisa, 0),
        icon: Package,
        color: 'bg-blue-500',
        description: 'Jumlah item dalam inventaris'
      },
      {
        title: 'Barang Masuk Bulan Ini',
        value: barangMasukBulanIni,
        icon: TrendingUp,
        color: 'bg-green-500',
        description: 'Item masuk bulan ini'
      },
      {
        title: 'Barang Keluar Bulan Ini',
        value: barangKeluarBulanIni,
        icon: TrendingDown,
        color: 'bg-red-500',
        description: 'Item keluar bulan ini'
      },
      {
        title: 'Total Anggota',
        value: anggota.length,
        icon: Users,
        color: 'bg-purple-500',
        description: 'Anggota terdaftar'
      }
    ];
  }, [stokBarang, barangMasuk, barangKeluar, anggota]);

  const lowStockItems = useMemo(() => stokBarang.filter(item => item.jumlah_sisa <= 5 && item.jumlah_sisa > 0), [stokBarang]);

  const recentActivities = useMemo(() => {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    const filterByMonth = (item, dateField) => {
      const itemDate = new Date(item[dateField]);
      return itemDate.getMonth() === currentMonth && itemDate.getFullYear() === currentYear;
    };

    const masuk = barangMasuk.filter(item => filterByMonth(item, 'tanggal_masuk')).map(item => ({
      type: 'Barang Masuk',
      date: item.tanggal_masuk,
      description: `${item.jumlah_barang} x ${item.nama_barang}`,
      icon: ArrowUpCircle,
      color: 'text-green-500'
    }));

    const keluar = barangKeluar.filter(item => filterByMonth(item, 'tanggal_keluar')).map(item => ({
      type: 'Barang Keluar',
      date: item.tanggal_keluar,
      description: `${item.jumlah_barang} x ${item.nama_barang}`,
      icon: ArrowDownCircle,
      color: 'text-red-500'
    }));

    const pinjam = peminjamanBarang.filter(item => filterByMonth(item, 'tanggal_peminjaman')).map(item => ({
      type: 'Peminjaman',
      date: item.tanggal_peminjaman,
      description: `${item.nama_barang} oleh ${item.anggota?.nama || 'N/A'}`,
      icon: ArrowRightLeft,
      color: 'text-blue-500'
    }));

    const kembali = pengembalianBarang.filter(item => filterByMonth(item, 'tanggal_pengembalian')).map(item => ({
      type: 'Pengembalian',
      date: item.tanggal_pengembalian,
      description: `${item.nama_barang} dari ${item.anggota?.nama || 'N/A'}`,
      icon: RotateCcw,
      color: 'text-purple-500'
    }));

    return [...masuk, ...keluar, ...pinjam, ...kembali]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);
  }, [barangMasuk, barangKeluar, peminjamanBarang, pengembalianBarang, anggota]);

  if (loading) {
    return (
        <>
            <Helmet>
                <title>Memuat... - SIMINSA</title>
            </Helmet>
            <div className="space-y-6 animate-pulse">
                <div className="space-y-2">
                  <div className="h-8 bg-gray-200 rounded-md w-1/4"></div>
                  <div className="h-4 bg-gray-200 rounded-md w-1/2"></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[...Array(4)].map((_, i) => (
                        <Card key={i} className="card-shadow">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                                    <div className="h-8 bg-gray-300 rounded w-16 mb-2"></div>
                                    <div className="h-3 bg-gray-200 rounded w-32"></div>
                                  </div>
                                  <div className="w-12 h-12 bg-gray-300 rounded-lg"></div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="card-shadow">
                        <CardHeader>
                            <div className="h-6 bg-gray-200 rounded-md w-1/3"></div>
                            <div className="h-4 bg-gray-200 rounded-md w-2/3 mt-2"></div>
                        </CardHeader>
                        <CardContent>
                           <div className="h-48 bg-gray-200 rounded-md"></div>
                        </CardContent>
                    </Card>
                    <Card className="card-shadow">
                        <CardHeader>
                            <div className="h-6 bg-gray-200 rounded-md w-1/3"></div>
                            <div className="h-4 bg-gray-200 rounded-md w-2/3 mt-2"></div>
                        </CardHeader>
                        <CardContent>
                           <div className="h-48 bg-gray-200 rounded-md"></div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Dashboard - SIMINSA</title>
        <meta name="description" content="Dashboard utama sistem manajemen inventaris sekolah SIMINSA" />
      </Helmet>

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-600 mt-2">Ringkasan aktivitas sistem inventaris sekolah</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="card-shadow hover:shadow-lg transition-shadow duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                      <p className="text-3xl font-bold text-gray-800 mt-2">{stat.value}</p>
                      <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
                    </div>
                    <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertTriangle className="w-5 h-5 text-orange-500" />
                  <span>Stok Menipis</span>
                </CardTitle>
                <CardDescription>
                  Barang dengan sisa stok 5 atau kurang
                </CardDescription>
              </CardHeader>
              <CardContent>
                {lowStockItems.length > 0 ? (
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {lowStockItems.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-800">{item.nama_barang}</p>
                          <p className="text-sm text-gray-600">{item.merk_produk}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-orange-600">{item.jumlah_sisa}</p>
                          <p className="text-xs text-gray-500">tersisa</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">Tidak ada barang dengan stok menipis</p>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <History className="w-5 h-5 text-indigo-500" />
                  <span>Aktivitas Transaksi Bulan Ini</span>
                </CardTitle>
                <CardDescription>
                  Daftar transaksi terbaru bulan ini
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recentActivities.length > 0 ? (
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {recentActivities.map((item, index) => (
                      <div key={index} className="flex items-center space-x-4 p-2">
                        <item.icon className={`w-6 h-6 ${item.color}`} />
                        <div className="flex-grow">
                          <p className="font-medium text-gray-800">{item.type}</p>
                          <p className="text-sm text-gray-600 truncate">{item.description}</p>
                        </div>
                        <p className="text-xs text-gray-500 whitespace-nowrap">
                          {new Date(item.date).toLocaleDateString('id-ID')}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">Tidak ada aktivitas bulan ini</p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;