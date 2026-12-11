import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import {
  RevealUp,
  SCROLL_REVEAL_EASE,
  SCROLL_REVEAL_VIEWPORT,
} from '../components/RevealUp';
import { SafeImage } from '../components/SafeImage';
import { useGymData } from '../context/GymDataContext';
import { CustomPageItem } from '../types';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface CustomPageViewProps {
  page: CustomPageItem;
  onOpenJoin: () => void;
}

export function CustomPageView({ page, onOpenJoin }: CustomPageViewProps) {
  const { settings } = useGymData();
  const paragraphs = page.content
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const whatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.gymName}! I'm interested in ${page.title}.`,
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <RevealUp
        distance={10}
        className="border-b border-zinc-200 dark:border-white/10 pb-8 max-w-3xl space-y-1.5"
      >
        {page.subtitle ? (
          <p className="text-xs font-semibold text-[#DC2626] dark:text-[#EF4444]">
            {page.subtitle}
          </p>
        ) : null}
        <h1
          className="font-display font-bold tracking-tight text-zinc-950 dark:text-white"
          style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
        >
          {page.title}
        </h1>
        {page.summary ? (
          <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed pt-1">
            {page.summary}
          </p>
        ) : null}
      </RevealUp>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={SCROLL_REVEAL_VIEWPORT}
        transition={{ duration: 0.34, delay: 0.05, ease: SCROLL_REVEAL_EASE }}
        className={`grid grid-cols-1 ${
          page.photoUrl ? 'lg:grid-cols-12' : ''
        } gap-8 items-start`}
      >
        {page.photoUrl ? (
          <div className="lg:col-span-5 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg overflow-hidden shadow-xs">
            <div className="aspect-[4/3] bg-zinc-100 dark:bg-[#09090B]">
              <SafeImage
                src={page.photoUrl}
                alt={page.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        ) : null}

        <div
          className={`${
            page.photoUrl ? 'lg:col-span-7' : ''
          } border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 sm:p-8 space-y-6 shadow-xs`}
        >
          {paragraphs.length > 0 ? (
            <div className="space-y-4">
              {paragraphs.map((para, idx) => (
                <p
                  key={`${page.id}-p-${idx}`}
                  className="text-sm sm:text-base text-zinc-700 dark:text-zinc-200 leading-relaxed whitespace-pre-line"
                >
                  {para}
                </p>
              ))}
            </div>
          ) : null}

          {page.highlights.length > 0 ? (
            <ul className="space-y-2.5 border-t border-zinc-200 dark:border-white/10 pt-5">
              {page.highlights.map((item, idx) => (
                <li
                  key={`${page.id}-hl-${idx}`}
                  className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-200"
                >
                  <Check className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {page.ctaAction !== 'none' && page.ctaText.trim() ? (
            <div className="pt-2 flex flex-wrap gap-3">
              {page.ctaAction === 'whatsapp' ? (
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{page.ctaText}</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onOpenJoin}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold rounded-md transition-colors"
                >
                  <span>{page.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : null}
        </div>
      </motion.div>
    </div>
  );
}
