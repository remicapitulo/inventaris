import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { DataProvider } from '@/contexts/DataContext';
import LoginPage from '@/pages/LoginPage';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Dashboard from '@/pages/Dashboard';
import StokBarang from '@/pages/transaksi/StokBarang';
import BarangMasuk from '@/pages/transaksi/BarangMasuk';
import BarangKeluar from '@/pages/transaksi/BarangKeluar';
import PeminjamanBarang from '@/pages/transaksi/PeminjamanBarang';
import PengembalianBarang from '@/pages/transaksi/PengembalianBarang';
import LaporanStok from '@/pages/laporan/LaporanStok.jsx';
import LaporanBarangMasuk from '@/pages/laporan/LaporanBarangMasuk.jsx';
import LaporanBarangKeluar from '@/pages/laporan/LaporanBarangKeluar.jsx';
import LaporanPeminjaman from '@/pages/laporan/LaporanPeminjaman.jsx';
import LaporanPengembalian from '@/pages/laporan/LaporanPengembalian.jsx';
import Anggota from '@/pages/Anggota.jsx';
import Pengguna from '@/pages/Pengguna.jsx';
import KategoriBarang from '@/pages/KategoriBarang.jsx';
import Pengaturan from '@/pages/Pengaturan.jsx';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route 
        path="/login" 
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />
        } 
      />
      <Route 
        path="/" 
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
        } 
      />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Dashboard />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/transaksi/stok-barang" element={
        <ProtectedRoute>
          <DashboardLayout>
            <StokBarang />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/transaksi/barang-masuk" element={
        <ProtectedRoute>
          <DashboardLayout>
            <BarangMasuk />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/transaksi/barang-keluar" element={
        <ProtectedRoute>
          <DashboardLayout>
            <BarangKeluar />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/transaksi/peminjaman-barang" element={
        <ProtectedRoute>
          <DashboardLayout>
            <PeminjamanBarang />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/transaksi/pengembalian-barang" element={
        <ProtectedRoute>
          <DashboardLayout>
            <PengembalianBarang />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/kategori-barang" element={
        <ProtectedRoute>
          <DashboardLayout>
            <KategoriBarang />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/laporan/stok" element={
        <ProtectedRoute>
          <DashboardLayout>
            <LaporanStok />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/laporan/barang-masuk" element={
        <ProtectedRoute>
          <DashboardLayout>
            <LaporanBarangMasuk />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/laporan/barang-keluar" element={
        <ProtectedRoute>
          <DashboardLayout>
            <LaporanBarangKeluar />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/laporan/peminjaman" element={
        <ProtectedRoute>
          <DashboardLayout>
            <LaporanPeminjaman />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/laporan/pengembalian" element={
        <ProtectedRoute>
          <DashboardLayout>
            <LaporanPengembalian />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/anggota" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Anggota />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/pengguna" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Pengguna />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/pengaturan" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Pengaturan />
          </DashboardLayout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <Helmet>
        <title>SIMINSA - Sistem Manajemen Inventaris Sekolah</title>
        <meta name="description" content="Sistem manajemen inventaris sekolah yang komprehensif untuk mengelola stok barang, transaksi, dan laporan inventaris." />
      </Helmet>
      <AuthProvider>
        <DataProvider>
          <AppRoutes />
          <Toaster />
        </DataProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;