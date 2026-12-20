import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { PageMeta } from '@/components/PageMeta';
import { Toaster } from '@/components/ui/toaster';
import { PWAInstallBadge } from '@/components/PWAInstallBadge';
import { OfflineIndicator } from '@/components/OfflineIndicator';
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
import LaporanStok from '@/pages/laporan/LaporanStok';
import LaporanBarangMasuk from '@/pages/laporan/LaporanBarangMasuk';
import LaporanBarangKeluar from '@/pages/laporan/LaporanBarangKeluar';
import LaporanPeminjaman from '@/pages/laporan/LaporanPeminjaman';
import LaporanPengembalian from '@/pages/laporan/LaporanPengembalian';
import Anggota from '@/pages/Anggota';
import Pengguna from '@/pages/Pengguna';
import KategoriBarang from '@/pages/KategoriBarang';
import Pengaturan from '@/pages/Pengaturan';

function ProtectedRoute({
  children,
  adminOnly = false,
}: {
  children: React.ReactNode;
  adminOnly?: boolean;
}) {
  const { isAuthenticated, currentUser } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && currentUser?.role !== 'Administrator') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/transaksi/stok-barang"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <StokBarang />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/transaksi/barang-masuk"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <BarangMasuk />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/transaksi/barang-keluar"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <BarangKeluar />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/transaksi/peminjaman-barang"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <PeminjamanBarang />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/transaksi/pengembalian-barang"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <PengembalianBarang />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/kategori-barang"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <KategoriBarang />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/laporan/stok"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <LaporanStok />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/laporan/barang-masuk"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <LaporanBarangMasuk />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/laporan/barang-keluar"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <LaporanBarangKeluar />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/laporan/peminjaman"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <LaporanPeminjaman />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/laporan/pengembalian"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <LaporanPengembalian />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/anggota"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Anggota />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/pengguna"
        element={
          <ProtectedRoute adminOnly>
            <DashboardLayout>
              <Pengguna />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/pengaturan"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Pengaturan />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <PageMeta
        title="SIMINSA - Sistem Manajemen Inventaris Sekolah"
        description="Sistem manajemen inventaris sekolah yang komprehensif untuk mengelola stok barang, transaksi, dan laporan inventaris."
      />
      <AuthProvider>
        <DataProvider>
          <AppRoutes />
          <PWAInstallBadge />
          <OfflineIndicator />
          <Toaster />
        </DataProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
