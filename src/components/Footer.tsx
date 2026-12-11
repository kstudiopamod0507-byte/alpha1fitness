import { ArrowUpRight, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useGymData } from '../context/GymDataContext';
import { PageRoute } from '../types';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { StyledGymName } from './BrandMark';
import { RevealUp } from './RevealUp';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { settings, visibleNavItems, hasMap } = useGymData();
  const whatsAppHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.gymName}!`,
  );

  return (
    <footer
      id="contact-section"
      className="scroll-mt-16 border-t border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-[#09090B] mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <RevealUp distance={10}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.gymName}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 object-cover rounded border border-zinc-200 dark:border-white/15"
                />
              ) : null}
              <StyledGymName gymName={settings.gymName} size="nav" />
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md">{settings.tagline}</p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1 text-sm text-zinc-700 dark:text-zinc-300">
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 hover:text-zinc-950 dark:hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 text-[#DC2626]" />
                <span className="tabular-nums">{settings.phone}</span>
              </a>
              {hasMap && settings.address ? (
                <>
                  <span className="hidden sm:inline text-zinc-400 dark:text-zinc-700" aria-hidden="true">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('map')}
                    className="inline-flex items-center gap-2 text-left hover:text-zinc-950 dark:hover:text-white transition-colors"
                  >
                    <MapPin className="w-4 h-4 text-[#DC2626] shrink-0" />
                    <span>{settings.address}</span>
                  </button>
                </>
              ) : null}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-base font-bold tracking-wide text-zinc-950 dark:text-white">
              Pages
            </h3>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              {visibleNavItems.map(({ route, label }) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(route)}
                    className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-base font-bold tracking-wide text-zinc-950 dark:text-white">
              Social &amp; WhatsApp
            </h3>
            <div className="space-y-2.5 text-sm">
              {settings.fbUrl ? (
                <a
                  href={settings.fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors py-1"
                >
                  <span>Facebook · {settings.fbFollowers}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#DC2626]" />
                </a>
              ) : null}
              {settings.tiktokUrl ? (
                <a
                  href={settings.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors py-1"
                >
                  <span>TikTok · {settings.tiktokFollowers}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#DC2626]" />
                </a>
              ) : null}
              <div className="pt-2">
                <a
                  href={whatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full px-4 py-2 bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Us</span>
                </a>
              </div>
            </div>
          </div>
          </div>
        </RevealUp>

        <RevealUp
          delay={0.05}
          distance={8}
          className="mt-10 pt-6 border-t border-zinc-200 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500"
        >
          <span>
            © {new Date().getFullYear()} {settings.gymName}
          </span>
          <span>{settings.hours}</span>
        </RevealUp>
      </div>
    </footer>
  );
}
