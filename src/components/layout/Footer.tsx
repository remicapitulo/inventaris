import React, { useState } from 'react';
import { ExternalLink, Mail, MessageCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useData } from '@/contexts/DataContext';

const WHATSAPP_NUMBER_DISPLAY = '0853-1099-9527';
const WHATSAPP_URL = 'https://wa.me/6285310999527';
const DEVELOPER_EMAIL = 'abuharipin@gmail.com';
const PUBLISH_YEAR = 2026;

interface FooterProps {
  compact?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ compact = false }) => {
  const { settings } = useData();
  const [contactOpen, setContactOpen] = useState(false);

  const ownerName = settings?.nama_sekolah || 'SIMINSA';

  return (
    <>
      <footer
        className={
          compact
            ? 'mt-6 text-center text-xs text-gray-500 space-y-1 no-print'
            : 'border-t border-gray-200 bg-white px-4 py-4 sm:px-6 pb-24 md:pb-4 text-xs text-gray-500 no-print'
        }
      >
        <div
          className={
            compact
              ? 'space-y-1'
              : 'flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left'
          }
        >
          <p>
            © {PUBLISH_YEAR} <span className="font-medium text-gray-700">{ownerName}</span> ·
            SIMINSA. Hak cipta dilindungi.
          </p>
          <p>
            Dibuat oleh:{' '}
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors cursor-pointer"
            >
              Abu Haripin
            </button>
          </p>
        </div>
      </footer>

      <AnimatePresence>
        {contactOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hubungi-pengembang-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm"
              onClick={() => setContactOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-[#0b1628] border border-slate-700/70 text-white shadow-2xl overflow-hidden"
            >
              <div className="flex items-start justify-between gap-3 px-6 pt-5 pb-4 border-b border-slate-800/80">
                <div>
                  <h2 id="hubungi-pengembang-title" className="text-base font-bold text-white">
                    Hubungi Pengembang
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Abu Haripin • Jasa Pembuatan Aplikasi Web &amp; PWA
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setContactOpen(false)}
                  aria-label="Tutup popup kontak pengembang"
                  className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-800/80 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-6 py-5 space-y-4">
                <p className="text-sm text-slate-300 leading-relaxed">
                  Tertarik memesan aplikasi web, sistem inventaris sekolah, atau sistem manajemen
                  lainnya? Silakan pilih saluran komunikasi berikut:
                </p>

                <div className="space-y-3">
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3.5 rounded-xl border border-emerald-500/45 bg-emerald-950/55 hover:bg-emerald-900/55 hover:border-emerald-400/70 px-4 py-3.5 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shrink-0 shadow-sm">
                      <MessageCircle className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white">Chat via WhatsApp</p>
                      <p className="text-xs text-emerald-200/85">{WHATSAPP_NUMBER_DISPLAY}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-emerald-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </a>

                  <a
                    href={`mailto:${DEVELOPER_EMAIL}`}
                    className="flex items-center gap-3.5 rounded-xl border border-sky-500/45 bg-sky-950/55 hover:bg-sky-900/55 hover:border-sky-400/70 px-4 py-3.5 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-sky-500 flex items-center justify-center shrink-0 shadow-sm">
                      <Mail className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white">Kirim Email</p>
                      <p className="text-xs text-sky-200/85 truncate">{DEVELOPER_EMAIL}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-sky-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </a>
                </div>

                <div className="pt-1 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setContactOpen(false)}
                    className="text-sm text-slate-300 hover:text-white px-4 py-1.5 rounded-lg hover:bg-slate-800/70 transition-colors cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Footer;
