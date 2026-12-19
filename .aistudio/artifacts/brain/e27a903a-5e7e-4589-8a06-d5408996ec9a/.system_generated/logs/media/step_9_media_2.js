import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, Package, TrendingUp, TrendingDown, 
  Users, UserCog, FileText, ChevronRight, BookOpenCheck, Layers, Settings, RotateCcw
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

const NavItem = ({ item, collapsed, currentPath, onClick, isOpen, onToggle }) => {
  const hasChildren = item.children && item.children.length > 0;

  const handleClick = () => {
    if (hasChildren) {
      onToggle();
    } else {
      onClick(); 
    }
  };

  const effectiveBasePath = hasChildren ? item.basePath : item.to;
  const isActive = hasChildren ? currentPath.startsWith(effectiveBasePath) : currentPath === effectiveBasePath;

  const commonClasses = "flex items-center p-3 rounded-lg transition-colors duration-200 w-full";
  const activeClasses = 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md';
  const inactiveClasses = 'text-gray-700 hover:bg-sky-100 hover:text-blue-600';
  const parentActiveClasses = 'font-semibold text-blue-700';

  const getParentClasses = () => {
    if (isActive) return cn(commonClasses, parentActiveClasses);
    return cn(commonClasses, inactiveClasses);
  };
  
  const getLinkClasses = ({ isActive: isChildActive }) => {
    if (isChildActive) return cn(commonClasses, activeClasses);
    return cn(commonClasses, inactiveClasses);
  };

  const renderContent = () => (
    <>
      {item.icon}
      <AnimatePresence>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto', transition: { duration: 0.2, delay: 0.1 } }}
            exit={{ opacity: 0, width: 0, transition: { duration: 0.1 } }}
            className="ml-3 whitespace-nowrap flex-1 text-left"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
      {!collapsed && hasChildren && (
        <motion.div initial={false} animate={{ rotate: isOpen ? 90 : 0 }} className="transition-transform">
          <ChevronRight size={16} />
        </motion.div>
      )}
    </>
  );

  return (
    <li>
      {hasChildren ? (
        <div role="button" onClick={handleClick} className={getParentClasses()}>
          {renderContent()}
        </div>
      ) : (
        <NavLink to={item.to} onClick={onClick} className={getLinkClasses}>
          {renderContent()}
        </NavLink>
      )}
      
      <AnimatePresence>
        {!collapsed && isOpen && hasChildren && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="pl-8 mt-1 space-y-1 overflow-hidden"
          >
            {item.children.map((child) => (
              <li key={child.to}>
                <NavLink
                  to={child.to}
                  onClick={onClick}
                  className={({ isActive: isChildActive }) =>
                    cn(
                      "flex items-center p-2 rounded-lg transition-colors duration-200 text-sm",
                      isChildActive ? 'bg-blue-100 text-blue-700 font-semibold'
                                    : 'text-gray-600 hover:bg-sky-100 hover:text-blue-600'
                    )
                  }
                >
                  {child.icon}
                  <span className="ml-3">{child.label}</span>
                </NavLink>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  );
};


const Sidebar = ({ collapsed, mobileOpen, setMobileOpen }) => {
  const location = useLocation();
  const { currentUser } = useAuth();
  const [openSubMenu, setOpenSubMenu] = useState('');

  const allNavItems = [
    { to: '/dashboard', basePath: '/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    {
      label: 'Transaksi',
      icon: <Package size={20} />,
      basePath: '/transaksi',
      children: [
        { to: '/transaksi/stok-barang', label: 'Stok Barang', icon: <Package size={18} /> },
        { to: '/transaksi/barang-masuk', label: 'Barang Masuk', icon: <TrendingUp size={18} /> },
        { to: '/transaksi/barang-keluar', label: 'Barang Keluar', icon: <TrendingDown size={18} /> },
        { to: '/transaksi/peminjaman-barang', label: 'Peminjaman', icon: <BookOpenCheck size={18} /> },
        { to: '/transaksi/pengembalian-barang', label: 'Pengembalian', icon: <RotateCcw size={18} /> },
      ],
    },
    { to: '/kategori-barang', basePath: '/kategori-barang', icon: <Layers size={20} />, label: 'Kategori Barang' },
    {
      label: 'Laporan',
      icon: <FileText size={20} />,
      basePath: '/laporan',
      children: [
        { to: '/laporan/stok', label: 'Laporan Stok', icon: <FileText size={18} /> },
        { to: '/laporan/barang-masuk', label: 'Laporan Masuk', icon: <FileText size={18} /> },
        { to: '/laporan/barang-keluar', label: 'Laporan Keluar', icon: <FileText size={18} /> },
        { to: '/laporan/peminjaman', label: 'Laporan Peminjaman', icon: <FileText size={18} /> },
        { to: '/laporan/pengembalian', label: 'Laporan Pengembalian', icon: <FileText size={18} /> },
      ],
    },
    { to: '/anggota', basePath: '/anggota', icon: <Users size={20} />, label: 'Anggota' },
    { to: '/pengguna', basePath: '/pengguna', icon: <UserCog size={20} />, label: 'Pengguna', adminOnly: true },
    { to: '/pengaturan', basePath: '/pengaturan', icon: <Settings size={20} />, label: 'Pengaturan' },
  ];
  
  const navItems = allNavItems.filter(item => !item.adminOnly || (item.adminOnly && currentUser && currentUser.role === 'Administrator'));
  
  useEffect(() => {
    const activeParent = navItems.find(item => item.basePath && location.pathname.startsWith(item.basePath));
    if (activeParent) {
      setOpenSubMenu(activeParent.basePath);
    }
  }, [location.pathname]);

  const handleToggleSubMenu = (basePath) => {
    setOpenSubMenu(prev => (prev === basePath ? '' : basePath));
  };
  
  const handleNavLinkClick = () => {
    if(mobileOpen) {
      setMobileOpen(false);
    }
  }

  return (
    <aside 
      className={cn(
        "fixed top-0 left-0 h-full z-50 bg-white shadow-lg border-r border-gray-200 flex flex-col transition-transform duration-300 ease-in-out md:relative md:z-auto md:shadow-none md:translate-x-0 md:transition-all",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
        collapsed ? "md:w-20" : "md:w-64"
      )}
    >
      <div className="h-full px-3 py-6 overflow-y-auto bg-gradient-to-b from-sky-50 to-blue-50">
        <div className={cn("flex items-center justify-between mb-8", collapsed ? "px-1 justify-center" : "px-2")}>
            <div className="flex items-center">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-sm">
                    <Package className="w-7 h-7 text-white" />
                </div>
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0, transition: { delay: 0.2 } }}
                      exit={{ opacity: 0, x: -20 }}
                      className="ml-3 text-2xl font-bold text-gray-800"
                    >
                      SIMINSA
                    </motion.span>
                  )}
                </AnimatePresence>
            </div>
        </div>
        <nav>
          <ul className="space-y-2 font-medium">
            {navItems.map((item) => (
              <NavItem 
                key={item.label || item.to} 
                item={item} 
                collapsed={collapsed} 
                currentPath={location.pathname} 
                onClick={handleNavLinkClick}
                isOpen={item.basePath === openSubMenu}
                onToggle={() => handleToggleSubMenu(item.basePath)}
              />
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;