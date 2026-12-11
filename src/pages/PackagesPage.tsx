import { Check, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import {
  RevealUp,
  SCROLL_REVEAL_EASE,
  SCROLL_REVEAL_VIEWPORT,
} from '../components/RevealUp';
import { useGymData } from '../context/GymDataContext';
import { buildWhatsAppUrl, formatRs } from '../utils/whatsapp';

export function PackagesPage() {
  const { packages, settings } = useGymData();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <RevealUp
        distance={10}
        className="border-b border-zinc-200 dark:border-white/10 pb-8 max-w-2xl space-y-1.5"
      >
        <p className="text-xs font-semibold text-[#DC2626] dark:text-[#EF4444]">
          Membership
        </p>
        <h1
          className="font-display font-bold tracking-tight text-zinc-950 dark:text-white"
          style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
        >
          Gym Packages
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Pick a plan and join via WhatsApp.
        </p>
      </RevealUp>

      {packages.length === 0 ? (
        <div className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-12 text-center">
          <p className="text-zinc-600 dark:text-zinc-400 text-sm">
            No packages available yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch">
          {packages.map((pkg, idx) => {
            const pkgWhatsAppHref = buildWhatsAppUrl(
              settings.whatsappNumber,
              `Hello ${settings.gymName}! I want to select the ${pkg.name} package (Rs. ${formatRs(pkg.price)} / ${pkg.billingCycle}).`,
            );
            return (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={SCROLL_REVEAL_VIEWPORT}
                transition={{ duration: 0.34, delay: (idx % 3) * 0.05, ease: SCROLL_REVEAL_EASE }}
                className={`h-full flex flex-col justify-between rounded-lg p-6 sm:p-7 border shadow-xs ${
                  pkg.featured
                    ? 'border-[#DC2626] bg-white dark:bg-[#141418]'
                    : 'border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215]'
                }`}
              >
                <div className="flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 min-h-[2.25rem]">
                    <h2 className="font-display text-3xl font-bold text-zinc-950 dark:text-white">
                      {pkg.name}
                    </h2>
                    {pkg.featured ? (
                      <span className="px-2.5 py-0.5 rounded bg-[#DC2626] text-white text-xs font-bold shrink-0">
                        Recommended
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-4 flex items-baseline gap-1.5 flex-nowrap">
                    <span className="font-mono text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white tabular-nums tracking-tight whitespace-nowrap">
                      {`Rs. ${formatRs(pkg.price)}`}
                    </span>
                    <span className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      {`/ ${pkg.billingCycle}`}
                    </span>
                  </div>

                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-3 leading-relaxed">
                    {pkg.description}
                  </p>

                  <ul className="mt-6 pt-5 border-t border-zinc-200 dark:border-white/10 space-y-2.5">
                    {pkg.features.map((feat, fIdx) => (
                      <li
                        key={`${pkg.id}-feat-${fIdx}`}
                        className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-300 leading-snug"
                      >
                        <Check className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                        <span className="min-w-0 break-words">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={pkgWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 w-full py-3.5 px-4 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-bold tracking-wider uppercase transition-colors duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>SELECT PACKAGE</span>
                </a>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
