import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useAuth } from '@/contexts/AuthContext';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { isAuthenticated } = useAuth();

  if (isOnline) return null;

  const positionClass = isAuthenticated ? 'bottom-20 md:bottom-4 left-3 md:left-4' : 'bottom-4 left-3 sm:left-4';

  return (
    <div
      className={`fixed z-40 flex items-center gap-2 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-medium text-white shadow-lg no-print ${positionClass}`}
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Mode Offline — Koneksi terputus</span>
    </div>
  );
};
