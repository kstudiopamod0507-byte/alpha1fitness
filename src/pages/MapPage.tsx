import { ArrowUpRight, MapPin, MessageCircle, Phone } from 'lucide-react';
import { motion } from 'motion/react';
import {
  RevealUp,
  SCROLL_REVEAL_EASE,
  SCROLL_REVEAL_VIEWPORT,
} from '../components/RevealUp';
import { useGymData } from '../context/GymDataContext';
import { buildMapEmbedUrl, buildWhatsAppUrl } from '../utils/whatsapp';

export function MapPage() {
  const { settings } = useGymData();

  const embedUrl = buildMapEmbedUrl(settings.mapLink, settings.address);
  const directWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.gymName}! I would like to visit the gym.`,
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <RevealUp
        distance={10}
        className="border-b border-zinc-200 dark:border-white/10 pb-8 max-w-2xl space-y-1.5"
      >
        <p className="text-xs font-semibold text-[#DC2626] dark:text-[#EF4444]">
          Location
        </p>
        <h1
          className="font-display font-bold tracking-tight text-zinc-950 dark:text-white"
          style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
        >
          Gym Map &amp; Contact
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Directions, hours, and WhatsApp.
        </p>
      </RevealUp>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={SCROLL_REVEAL_VIEWPORT}
          transition={{ duration: 0.34, ease: SCROLL_REVEAL_EASE }}
          className="lg:col-span-7 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg overflow-hidden min-h-[380px] flex flex-col shadow-xs"
        >
          <iframe
            title={`${settings.gymName} Google Map`}
            src={embedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full flex-1 min-h-[380px] border-0 grayscale contrast-125 dark:invert-[0.92]"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={SCROLL_REVEAL_VIEWPORT}
          transition={{ duration: 0.34, delay: 0.06, ease: SCROLL_REVEAL_EASE }}
          className="lg:col-span-5 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-7 flex flex-col justify-between space-y-6 shadow-xs"
        >
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <MapPin className="w-4 h-4 text-[#DC2626] dark:text-[#EF4444]" />
                <span>Address</span>
              </div>
              <p className="text-base font-medium text-zinc-950 dark:text-white">
                {settings.address}
              </p>
            </div>

            <div className="space-y-1.5 pt-4 border-t border-zinc-200 dark:border-white/10">
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <Phone className="w-4 h-4 text-[#DC2626] dark:text-[#EF4444]" />
                <span>Phone &amp; WhatsApp</span>
              </div>
              <p className="font-mono text-base font-semibold text-zinc-950 dark:text-white tabular-nums">
                {settings.phone}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-zinc-200 dark:border-white/10">
              <a
                href={settings.fbUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] hover:border-[#DC2626] dark:hover:border-white/25 p-3.5 rounded-md transition-colors"
              >
                <p className="text-xs text-zinc-600 dark:text-zinc-400">Facebook</p>
                <p className="font-display text-xl font-bold text-zinc-950 dark:text-white mt-0.5 tabular-nums">
                  {settings.fbFollowers}
                </p>
              </a>
              <a
                href={settings.tiktokUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] hover:border-[#DC2626] dark:hover:border-white/25 p-3.5 rounded-md transition-colors"
              >
                <p className="text-xs text-zinc-600 dark:text-zinc-400">TikTok</p>
                <p className="font-display text-xl font-bold text-zinc-950 dark:text-white mt-0.5 tabular-nums">
                  {settings.tiktokFollowers}
                </p>
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <a
              href={settings.mapLink || embedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold rounded-md transition-colors"
            >
              <span>Open in Google Maps</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <a
              href={directWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold rounded-md transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
