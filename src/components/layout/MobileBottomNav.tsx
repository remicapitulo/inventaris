import React, { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  TrendingUp,
  TrendingDown,
  BookOpenCheck,
  RotateCcw,
  Layers,
  Users,
  UserCog,
  Settings,
  FileText,
  Menu,
  X,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

interface MobileBottomNavProps {
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
}

interface PrimaryTab {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const primaryTabs: PrimaryTab[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transaksi/stok-barang', label: 'Stok', icon: Package },
  { to: '/transaksi/barang-masuk', label: 'Masuk', icon: TrendingUp },
  { to: '/transaksi/peminjaman-barang', label: 'Pinjam', icon: BookOpenCheck },
];

const primaryPaths = new Set(primaryTabs.map((tab) => tab.to));

const MobileBottomNav = ({ menuOpen, setMenuOpen }: MobileBottomNavProps) => {
  const location = useLocation();
  const { currentUser, logout } = useAuth();
  const isAdmin = currentUser?.role === 'Administrator';
  const isSecondaryRouteActive = !primaryPaths.has(location.pathname);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, setMenuOpen]);

  const handleLogout = () => {
    setMenuOpen(false);
    void logout();
  };

  const transaksiItems = [
    { to: '/transaksi/stok-barang', label: 'Stok Barang', icon: Package },
    { to: '/transaksi/barang-masuk', label: 'Barang Masuk', icon: TrendingUp },
    { to: '/transaksi/barang-keluar', label: 'Barang Keluar', icon: TrendingDown },
    { to: '/transaksi/peminjaman-barang', label: 'Peminjaman', icon: BookOpenCheck },
    { to: '/transaksi/pengembalian-barang', label: 'Pengembalian', icon: RotateCcw },
  ];

  const kelolaItems = [
    { to: '/kategori-barang', label: 'Kategori Barang', icon: Layers },
    { to: '/anggota', label: 'Anggota', icon: Users },
    ...(isAdmin ? [{ to: '/pengguna', label: 'Pengguna', icon: UserCog }] : []),
    { to: '/pengaturan', label: 'Pengaturan', icon: Settings },
  ];

  const laporanItems = [
    { to: '/laporan/stok', label: 'Laporan Stok', icon: FileText },
    { to: '/laporan/barang-masuk', label: 'Laporan Masuk', icon: FileText },
    { to: '/laporan/barang-keluar', label: 'Laporan Keluar', icon: FileText },
    { to: '/laporan/peminjaman', label: 'Laporan Peminjaman', icon: FileText },
    { to: '/laporan/pengembalian', label: 'Laporan Pengembalian', icon: FileText },
  ];

  const renderSection = (
    title: string,
    items: Array<{ to: string; label: string; icon: React.ComponentType<{ className?: string }> }>
  ) => (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 px-1">{title}</p>
      <div className="grid grid-cols-2 gap-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-sm transition-colors',
                isActive
                  ? 'bg-blue-50 border-blue-200 text-blue-700 font-semibold'
                  : 'bg-gray-50/70 border-gray-100 text-gray-700 active:bg-blue-50'
              )}
            >
              <span
                className={cn(
                  'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                  isActive ? 'bg-blue-600 text-white' : 'bg-white text-blue-600 shadow-sm'
                )}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/45 md:hidden no-print"
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed inset-x-0 bottom-0 z-50 md:hidden bg-white rounded-t-2xl shadow-2xl border-t border-gray-200 max-h-[82vh] flex flex-col no-print"
            >
              <div className="pt-2.5 pb-2 px-4 border-b border-gray-100 shrink-0">
                <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-3" />
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-gray-800">Menu Lainnya</h2>
                    <p className="text-xs text-gray-500">
                      {currentUser?.name} • {currentUser?.role}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200"
                    aria-label="Tutup menu"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto px-4 py-4 space-y-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
                {renderSection('Transaksi', transaksiItems)}
                {renderSection('Data & Pengaturan', kelolaItems)}
                {renderSection('Laporan', laporanItems)}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-red-200 bg-red-50 text-red-600 text-sm font-semibold active:bg-red-100 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar dari Akun</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <nav
        aria-label="Navigasi Mobile"
        className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] md:hidden no-print pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16">
          {primaryTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = location.pathname === tab.to && !menuOpen;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-1 px-1 transition-colors',
                  isActive ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                )}
              >
                {isActive && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-blue-600" />
                )}
                <Icon className="w-5 h-5" />
                <span className={cn('text-[11px] leading-none truncate', isActive && 'font-semibold')}>
                  {tab.label}
                </span>
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className={cn(
              'relative flex flex-col items-center justify-center gap-1 px-1 transition-colors',
              menuOpen || isSecondaryRouteActive
                ? 'text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            )}
            aria-label="Menu Lain"
            aria-expanded={menuOpen}
          >
            {(menuOpen || isSecondaryRouteActive) && (
              <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-blue-600" />
            )}
            <Menu className="w-5 h-5" />
            <span
              className={cn(
                'text-[11px] leading-none truncate',
                (menuOpen || isSecondaryRouteActive) && 'font-semibold'
              )}
            >
              Menu Lain
            </span>
          </button>
        </div>
      </nav>
    </>
  );
};

export default MobileBottomNav;
