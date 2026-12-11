import { Menu, MessageCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useGymData } from '../context/GymDataContext';
import { PageRoute } from '../types';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { StyledGymName } from './BrandMark';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onOpenJoin: () => void;
  onOpenContact: () => void;
}

export function Navbar({
  currentRoute,
  onNavigate,
  onOpenJoin,
  onOpenContact,
}: NavbarProps) {
  const { settings, visibleNavItems } = useGymData();
  const [menuOpen, setMenuOpen] = useState(false);

  const whatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.gymName}!`,
  );

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleSelectPage = (route: PageRoute) => {
    setMenuOpen(false);
    onNavigate(route);
  };

  const handleJoinClick = () => {
    setMenuOpen(false);
    onOpenJoin();
  };

  const handleContactClick = () => {
    setMenuOpen(false);
    onOpenContact();
  };

  const drawer = (
    <AnimatePresence>
      {menuOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end items-start p-3 sm:p-4"
        >
          <motion.aside
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            aria-label="Pages menu"
            className="w-[min(19.5rem,calc(100vw-1.5rem))] max-h-[86dvh] overflow-y-auto bg-white dark:bg-[#09090B] border border-zinc-200 dark:border-white/15 rounded-xl flex flex-col gap-3 p-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-zinc-200 dark:border-white/10">
              <span className="font-display text-xl font-bold tracking-wide text-zinc-950 dark:text-white">
                Menu
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close pages menu"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-zinc-200 dark:border-white/15 hover:border-[#DC2626] dark:hover:border-[#DC2626] text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold rounded-md transition-colors shrink-0"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp Us</span>
            </a>

            <nav className="flex flex-col gap-1" aria-label="Corner pages navigation">
              {visibleNavItems.map((item) => {
                const active = currentRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleSelectPage(item.route)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-md text-sm font-semibold transition-colors duration-150 flex items-center justify-between whitespace-nowrap ${
                      active
                        ? 'bg-[#DC2626] text-white'
                        : 'text-zinc-700 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#141418]'
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    <span
                      className={`text-xs ${
                        active ? 'text-white' : 'text-[#DC2626] dark:text-[#EF4444]'
                      }`}
                      aria-hidden="true"
                    >
                      →
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleContactClick}
                className="w-full text-left px-3.5 py-2.5 rounded-md text-sm font-semibold transition-colors duration-150 flex items-center justify-between whitespace-nowrap text-zinc-700 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#141418]"
              >
                <span className="truncate">Contact</span>
                <span className="text-xs text-[#DC2626] dark:text-[#EF4444]" aria-hidden="true">
                  →
                </span>
              </button>

              <button
                type="button"
                onClick={handleJoinClick}
                className="w-full text-left px-3.5 py-2.5 mt-1 rounded-md text-sm font-bold transition-colors duration-150 flex items-center justify-between whitespace-nowrap bg-[#DC2626] hover:bg-[#B91C1C] text-white"
              >
                <span>Join Now</span>
                <span className="text-xs text-white" aria-hidden="true">
                  →
                </span>
              </button>
            </nav>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-200 dark:border-white/15 bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => handleSelectPage('home')}
            className="min-w-0 flex items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] rounded"
          >
            <span className="min-w-0 overflow-hidden">
              <StyledGymName gymName={settings.gymName} size="nav" />
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close pages menu' : 'Open pages menu'}
              aria-expanded={menuOpen}
              className="w-10 h-10 sm:w-11 sm:h-11 inline-flex items-center justify-center rounded-md border border-zinc-200 dark:border-white/15 bg-zinc-100 dark:bg-[#121215] hover:border-[#DC2626] dark:hover:border-[#DC2626] text-zinc-900 dark:text-white transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
            >
              {menuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {typeof document !== 'undefined' ? createPortal(drawer, document.body) : drawer}
    </>
  );
}
