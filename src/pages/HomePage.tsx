import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useRef } from 'react';
import {
  RevealUp,
  SCROLL_REVEAL_EASE,
  SCROLL_REVEAL_VIEWPORT,
} from '../components/RevealUp';
import { SafeImage } from '../components/SafeImage';
import { useGymData } from '../context/GymDataContext';
import { PageRoute, ShopItem } from '../types';
import { buildMapEmbedUrl, buildWhatsAppUrl, formatRs } from '../utils/whatsapp';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenJoin: (packageId?: string) => void;
  onOrderItem: (item: ShopItem) => void;
}

function ScrollWordHeading({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white mt-1 flex flex-wrap gap-x-2.5">
      {words.map((word, idx) => (
        <motion.span
          key={`${text}-${idx}`}
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={SCROLL_REVEAL_VIEWPORT}
          transition={{
            duration: 0.34,
            delay: idx * 0.045,
            ease: SCROLL_REVEAL_EASE,
          }}
          className="inline-block will-change-transform"
        >
          {word}
        </motion.span>
      ))}
    </h2>
  );
}

export function HomePage({ onNavigate, onOpenJoin, onOrderItem }: HomePageProps) {
  const {
    settings,
    packages,
    trainers,
    shopItems,
    galleryItems,
    visibleCustomPages,
    hasPackages,
    hasShop,
    hasTrainers,
    hasGallery,
    hasMap,
  } = useGymData();

  const heroRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Spring-smoothed GPU-only parallax so wheel/touch scrolling stays 60fps
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.25,
  });
  const heroY = useTransform(smoothProgress, [0, 1], ['0%', '14%']);
  const heroScale = useTransform(smoothProgress, [0, 1], [1, 1.06]);

  const mapEmbedUrl = buildMapEmbedUrl(settings.mapLink, settings.address);
  const whatsAppHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.gymName}!`,
  );

  // Build dynamic sequential section numbering across visible sections only
  let sectionCounter = 0;
  const nextSectionNum = () => String(++sectionCounter).padStart(2, '0');

  const packagesNum = hasPackages ? nextSectionNum() : '';
  const shopNum = hasShop ? nextSectionNum() : '';
  const trainersNum = hasTrainers ? nextSectionNum() : '';
  const galleryNum = hasGallery ? nextSectionNum() : '';
  const mapNum = hasMap ? nextSectionNum() : '';

  return (
    <div>
      {/* HERO: Centered Dark Moody Gym Banner — No Duplicate Logo, No Cropping, High-Contrast Scrim */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-[#09090B] border-b border-zinc-200 dark:border-white/10"
      >
        {/* Ambient Full-Bleed Blurred Layer (Prevents empty bars around uncropped photo) */}
        <div className="absolute inset-0 pointer-events-none">
          <SafeImage
            src={settings.heroPhotoUrl}
            alt=""
            className="w-full h-full object-cover object-center opacity-45 blur-xl scale-110"
          />
        </div>

        {/* Scroll-Animated Full Uncropped Lifter Photo */}
        <motion.div
          style={{ y: heroY, scale: heroScale }}
          className="absolute inset-0 pointer-events-none transform-gpu will-change-transform"
        >
          <SafeImage
            src={settings.heroPhotoUrl}
            alt="Strength training with heavy barbell at ALPHA 1 FITNESS"
            className="w-full h-full object-contain md:object-cover object-center"
          />
        </motion.div>

        {/* Multi-Layer Dark Black Gradient Overlay + Crimson Depth */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#09090B]/85 via-[#09090B]/60 to-[#09090B]/95" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(9,9,11,0.48) 0%, rgba(9,9,11,0.82) 68%, rgba(9,9,11,0.95) 100%)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, var(--theme-accent-glow), transparent 60%)',
          }}
        />

        {/* Centered Hero Content — Tagline, Big Heading & 2 Action Buttons Only */}
        <div className="relative z-10 min-h-[62svh] sm:min-h-[72svh] flex items-center justify-center px-5 sm:px-8 lg:px-10 py-14 sm:py-20">
          <div className="max-w-4xl mx-auto w-full text-center flex flex-col items-center space-y-4 sm:space-y-5">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-zinc-100 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
            >
              {settings.tagline || 'MORATUWA | OPEN 5 AM - 10:30 PM'}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-bold uppercase italic tracking-tight text-white leading-[0.95] text-balance drop-shadow-[0_6px_28px_rgba(0,0,0,0.95)]"
              style={{ fontSize: 'clamp(2.45rem, 6.2vw, 5.25rem)' }}
            >
              <span>TRAIN HARD. </span>
              <span className="text-[#EF4444]">NO EXCUSES.</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-row items-center justify-center gap-3 sm:gap-4 pt-3 w-full"
            >
              <button
                type="button"
                onClick={() => onOpenJoin()}
                className="inline-flex items-center justify-center gap-2 px-5 sm:px-8 py-3 sm:py-3.5 bg-[#DC2626] hover:bg-[#B91C1C] border-2 border-[#DC2626] hover:border-[#B91C1C] text-white text-xs sm:text-sm font-bold tracking-wider uppercase rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 shadow-lg shadow-[#DC2626]/25 cursor-pointer"
              >
                <span>JOIN NOW</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-3.5 bg-black/35 hover:bg-white text-white hover:text-[#09090B] border-2 border-white/90 text-xs sm:text-sm font-bold tracking-wider uppercase rounded-md backdrop-blur-xs transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>SHOP</span>
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* NEXT SECTION: Heavy Iron. Heavy Results. (Starts immediately below hero with full padding) */}
      <section
        id="explore-start"
        className="scroll-mt-16 py-10 sm:py-14 bg-[#F1F5F9] dark:bg-[#0F0F13] border-b border-zinc-200 dark:border-white/10"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <RevealUp distance={12} className="max-w-2xl space-y-2">
              <h2
                className="font-display font-bold italic tracking-tight text-zinc-950 dark:text-white leading-[1.02]"
                style={{ fontSize: 'clamp(2rem, 4.5vw, 3.35rem)' }}
              >
                <span>Heavy Iron. </span>
                <span className="text-[#DC2626] dark:text-[#EF4444]">Heavy Results.</span>
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 font-medium leading-relaxed">
                Strength equipment, serious coaching, and full training access every day.
              </p>
            </RevealUp>

            <RevealUp
              delay={0.07}
              distance={10}
              className="inline-flex items-center gap-2 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 font-medium shrink-0"
            >
              <Clock className="w-4 h-4 text-[#DC2626] dark:text-[#EF4444] shrink-0" />
              <span>{settings.hours}</span>
            </RevealUp>
          </div>
        </div>
      </section>

      {/* SECTION: PACKAGES (Auto-hidden when empty) */}
      {hasPackages ? (
        <section className="py-14 sm:py-20 bg-[#F8FAFC] dark:bg-[#09090B] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <RevealUp
              distance={10}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-zinc-200 dark:border-white/10"
            >
              <div>
                <p className="text-xs font-semibold text-[#DC2626] dark:text-[#EF4444]">
                  {packagesNum}. Membership
                </p>
                <ScrollWordHeading text="Gym Packages" />
              </div>
              <button
                type="button"
                onClick={() => onNavigate('packages')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-900 dark:bg-white text-white dark:text-[#09090B] hover:bg-zinc-800 dark:hover:bg-zinc-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>All Packages</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#EF4444] dark:text-[#DC2626]" />
              </button>
            </RevealUp>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {packages.slice(0, 3).map((pkg, idx) => {
                const pkgWhatsAppHref = buildWhatsAppUrl(
                  settings.whatsappNumber,
                  `Hello ${settings.gymName}! I want to select the ${pkg.name} package (Rs. ${formatRs(pkg.price)} / ${pkg.billingCycle}).`,
                );
                return (
                  <motion.div
                    key={pkg.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.02 }}
                    transition={{ duration: 0.32, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className={`h-full flex flex-col justify-between rounded-lg p-6 sm:p-7 border transition-transform duration-150 hover:-translate-y-1 ${
                      pkg.featured
                        ? 'border-[#DC2626] bg-white dark:bg-[#141418] ring-1 ring-[#DC2626]/20 dark:ring-white/15 shadow-sm'
                        : 'border-zinc-200 dark:border-white/20 bg-white dark:bg-[#121215] shadow-xs'
                    }`}
                  >
                    <div className="flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-3 min-h-[2rem]">
                        <h3 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                          {pkg.name}
                        </h3>
                        {pkg.featured ? (
                          <span className="px-2.5 py-0.5 rounded bg-[#DC2626] text-white text-xs font-bold shrink-0">
                            Popular
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-3 flex items-baseline gap-1.5 flex-nowrap">
                        <span className="font-mono text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white tabular-nums tracking-tight whitespace-nowrap">
                          {`Rs. ${formatRs(pkg.price)}`}
                        </span>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                          {`/ ${pkg.billingCycle}`}
                        </span>
                      </div>

                      <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
                        {pkg.description}
                      </p>

                      <ul className="mt-5 space-y-2.5 border-t border-zinc-200 dark:border-white/10 pt-4">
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
                      className="mt-7 w-full py-3.5 px-4 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-bold tracking-wider uppercase transition-colors duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>SELECT PACKAGE</span>
                    </a>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION: STORE / ALPHA SHOP (Auto-hidden when empty) */}
      {hasShop ? (
        <section className="py-14 sm:py-20 bg-[#F1F5F9] dark:bg-[#0F0F13] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <RevealUp
              distance={10}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-zinc-200 dark:border-white/10"
            >
              <div>
                <p className="text-xs font-semibold text-[#DC2626] dark:text-[#EF4444]">
                  {shopNum}. Store
                </p>
                <ScrollWordHeading text="Alpha Shop" />
              </div>
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-900 dark:bg-white text-white dark:text-[#09090B] hover:bg-zinc-800 dark:hover:bg-zinc-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open Full Shop</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#EF4444] dark:text-[#DC2626]" />
              </button>
            </RevealUp>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {shopItems.slice(0, 3).map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={SCROLL_REVEAL_VIEWPORT}
                  transition={{ duration: 0.34, delay: idx * 0.05, ease: SCROLL_REVEAL_EASE }}
                  onClick={() => onOrderItem(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOrderItem(item);
                    }
                  }}
                  className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#141418] rounded-lg overflow-hidden cursor-pointer group hover:border-[#DC2626] dark:hover:border-white/30 transition-all duration-150 hover:-translate-y-1 flex flex-col shadow-xs"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-[#09090B]">
                    <SafeImage
                      src={item.photoUrl}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                        <span>{item.category}</span>
                        <span>{item.inStock ? 'In Stock' : 'Pre-Order'}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-zinc-950 dark:text-white mt-1.5">
                        {item.name}
                      </h3>
                      {item.description ? (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1.5">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-200 dark:border-white/10">
                      <span className="font-mono text-lg font-semibold text-[#DC2626] dark:text-[#EF4444] tabular-nums">
                        Rs. {formatRs(item.price)}
                      </span>
                      <span className="px-3.5 py-1.5 bg-[#DC2626] group-hover:bg-[#B91C1C] text-white text-xs font-semibold rounded transition-colors">
                        Order Item
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION: TRAINERS (Auto-hidden when empty) */}
      {hasTrainers ? (
        <section className="py-14 sm:py-20 bg-[#F8FAFC] dark:bg-[#09090B] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <RevealUp
              distance={10}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-zinc-200 dark:border-white/10"
            >
              <div>
                <p className="text-xs font-semibold text-[#DC2626] dark:text-[#EF4444]">
                  {trainersNum}. Team
                </p>
                <ScrollWordHeading text="Our Trainers" />
              </div>
              <button
                type="button"
                onClick={() => onNavigate('trainers')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-900 dark:bg-white text-white dark:text-[#09090B] hover:bg-zinc-800 dark:hover:bg-zinc-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>All Trainers</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#EF4444] dark:text-[#DC2626]" />
              </button>
            </RevealUp>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trainers.slice(0, 3).map((trainer, idx) => (
                <motion.div
                  key={trainer.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={SCROLL_REVEAL_VIEWPORT}
                  transition={{ duration: 0.34, delay: idx * 0.05, ease: SCROLL_REVEAL_EASE }}
                  className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg overflow-hidden group flex flex-col shadow-xs"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-zinc-100 dark:bg-[#09090B]">
                    <SafeImage
                      src={trainer.photoUrl}
                      alt={trainer.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <p className="text-xs text-[#DC2626] dark:text-[#EF4444] font-medium">
                        {trainer.role}
                      </p>
                      <h3 className="font-display text-2xl font-bold text-zinc-950 dark:text-white mt-0.5">
                        {trainer.name}
                      </h3>
                      {trainer.experience ? (
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                          {trainer.experience}
                        </p>
                      ) : null}
                      {trainer.bio ? (
                        <p className="text-sm text-zinc-700 dark:text-zinc-300 mt-2">
                          {trainer.bio}
                        </p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenJoin()}
                      className="w-full py-2.5 px-4 border border-zinc-300 dark:border-white/15 hover:border-[#DC2626] dark:hover:border-[#DC2626] hover:bg-[#DC2626] dark:hover:bg-[#DC2626] text-zinc-900 dark:text-white hover:text-white text-xs font-semibold rounded-md transition-colors"
                    >
                      Train with {trainer.name.split(' ')[0]}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION: GALLERY (Auto-hidden when empty) */}
      {hasGallery ? (
        <section className="py-14 sm:py-20 bg-[#F1F5F9] dark:bg-[#0F0F13] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <RevealUp
              distance={10}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-zinc-200 dark:border-white/10"
            >
              <div>
                <p className="text-xs font-semibold text-[#DC2626] dark:text-[#EF4444]">
                  {galleryNum}. Photos
                </p>
                <ScrollWordHeading text="Gym Gallery" />
              </div>
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-900 dark:bg-white text-white dark:text-[#09090B] hover:bg-zinc-800 dark:hover:bg-zinc-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>View All Photos</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#EF4444] dark:text-[#DC2626]" />
              </button>
            </RevealUp>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {galleryItems.slice(0, 3).map((photo, idx) => (
                <motion.button
                  key={photo.id}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={SCROLL_REVEAL_VIEWPORT}
                  transition={{ duration: 0.34, delay: idx * 0.05, ease: SCROLL_REVEAL_EASE }}
                  onClick={() => onNavigate('gallery')}
                  className="group border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#141418] rounded-lg overflow-hidden text-left hover:border-[#DC2626] dark:hover:border-white/25 transition-colors shadow-xs"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-zinc-100 dark:bg-[#09090B]">
                    <SafeImage
                      src={photo.photoUrl}
                      alt={photo.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-[#DC2626] dark:text-[#EF4444] font-medium">
                        {photo.category}
                      </p>
                      <h3 className="text-sm font-semibold text-zinc-950 dark:text-white truncate mt-0.5">
                        {photo.title}
                      </h3>
                    </div>
                    <span className="text-xs text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white shrink-0">
                      View →
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION: MAP & SOCIAL MEDIA (Auto-hidden when empty) */}
      {hasMap ? (
        <section className="py-14 sm:py-20 bg-[#F8FAFC] dark:bg-[#09090B] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <RevealUp
              distance={10}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-white/10"
            >
              <div>
                <p className="text-xs font-semibold text-[#DC2626] dark:text-[#EF4444]">
                  {mapNum}. Visit &amp; Follow
                </p>
                <ScrollWordHeading text="Map & Social Media" />
              </div>
              <button
                type="button"
                onClick={() => onNavigate('map')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-900 dark:bg-white text-white dark:text-[#09090B] hover:bg-zinc-800 dark:hover:bg-zinc-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>Full Map Page</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#EF4444] dark:text-[#DC2626]" />
              </button>
            </RevealUp>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <RevealUp
                distance={12}
                className="lg:col-span-7 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg overflow-hidden min-h-[280px] sm:min-h-[340px] flex flex-col shadow-xs"
              >
                <iframe
                  title={`${settings.gymName} Location Map`}
                  src={mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full flex-1 min-h-[280px] sm:min-h-[340px] border-0 grayscale contrast-125 dark:invert-[0.92]"
                />
              </RevealUp>

              <RevealUp
                delay={0.06}
                distance={12}
                className="lg:col-span-5 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-6 sm:p-7 flex flex-col justify-between space-y-6 shadow-xs"
              >
                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                      <MapPin className="w-4 h-4 text-[#DC2626] dark:text-[#EF4444]" />
                      <span>Location</span>
                    </div>
                    <p className="text-base font-medium text-zinc-950 dark:text-white">
                      {settings.address}
                    </p>
                  </div>

                  <div className="space-y-1 pt-3 border-t border-zinc-200 dark:border-white/10">
                    <div className="flex items-center gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                      <Clock className="w-4 h-4 text-[#DC2626] dark:text-[#EF4444]" />
                      <span>Hours</span>
                    </div>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300">{settings.hours}</p>
                  </div>

                  <div className="space-y-1 pt-3 border-t border-zinc-200 dark:border-white/10">
                    <div className="flex items-center gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                      <Phone className="w-4 h-4 text-[#DC2626] dark:text-[#EF4444]" />
                      <span>Phone &amp; WhatsApp</span>
                    </div>
                    <p className="font-mono text-base font-semibold text-zinc-950 dark:text-white tabular-nums">
                      {settings.phone}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-zinc-200 dark:border-white/10">
                    <a
                      href={settings.fbUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] hover:border-[#DC2626] dark:hover:border-white/30 p-4 rounded-md transition-colors group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-zinc-600 dark:text-zinc-400">Facebook</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#EF4444]" />
                      </div>
                      <p className="font-display text-2xl font-bold text-zinc-950 dark:text-white mt-1 tabular-nums">
                        {settings.fbFollowers}
                      </p>
                    </a>

                    <a
                      href={settings.tiktokUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090B] hover:border-[#DC2626] dark:hover:border-white/30 p-4 rounded-md transition-colors group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-zinc-600 dark:text-zinc-400">TikTok</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#EF4444]" />
                      </div>
                      <p className="font-display text-2xl font-bold text-zinc-950 dark:text-white mt-1 tabular-nums">
                        {settings.tiktokFollowers}
                      </p>
                    </a>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={settings.mapLink || mapEmbedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold rounded-md transition-colors"
                  >
                    <span>Open Google Maps</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <a
                    href={whatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold rounded-md transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </RevealUp>
            </div>
          </div>
        </section>
      ) : null}

      {/* CUSTOM ADMIN PAGES (Auto-rendered down HomePage when populated) */}
      {visibleCustomPages.map((page, idx) => {
        const pageNum = nextSectionNum();
        const isAltBg = idx % 2 === 0;
        const pageWhatsAppUrl = buildWhatsAppUrl(
          settings.whatsappNumber,
          `Hello ${settings.gymName}! I'm interested in ${page.title}.`,
        );

        return (
          <section
            key={page.id}
            className={`py-14 sm:py-20 ${
              isAltBg
                ? 'bg-[#F1F5F9] dark:bg-[#0F0F13]'
                : 'bg-[#F8FAFC] dark:bg-[#09090B]'
            } border-b border-zinc-200 dark:border-white/10`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <RevealUp
                distance={10}
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-zinc-200 dark:border-white/10"
              >
                <div>
                  <p className="text-xs font-semibold text-[#DC2626] dark:text-[#EF4444]">
                    {pageNum}. {page.subtitle || 'Featured'}
                  </p>
                  <ScrollWordHeading text={page.title} />
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(`page:${page.slug}`)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-900 dark:bg-white text-white dark:text-[#09090B] hover:bg-zinc-800 dark:hover:bg-zinc-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Open Page</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#EF4444] dark:text-[#DC2626]" />
                </button>
              </RevealUp>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={SCROLL_REVEAL_VIEWPORT}
                transition={{ duration: 0.36, ease: SCROLL_REVEAL_EASE }}
                className={`grid grid-cols-1 ${
                  page.photoUrl ? 'lg:grid-cols-12' : ''
                } gap-8 items-center border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg overflow-hidden p-6 sm:p-8 shadow-xs`}
              >
                {page.photoUrl ? (
                  <div className="lg:col-span-5 aspect-[16/10] rounded-md overflow-hidden bg-zinc-100 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10">
                    <SafeImage
                      src={page.photoUrl}
                      alt={page.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : null}

                <div className={`${page.photoUrl ? 'lg:col-span-7' : ''} space-y-4`}>
                  {page.summary ? (
                    <p className="text-base sm:text-lg font-medium text-zinc-950 dark:text-white">
                      {page.summary}
                    </p>
                  ) : null}
                  {page.content ? (
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line line-clamp-5">
                      {page.content}
                    </p>
                  ) : null}

                  {page.highlights.length > 0 ? (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                      {page.highlights.slice(0, 6).map((hl, hIdx) => (
                        <li
                          key={`${page.id}-home-hl-${hIdx}`}
                          className="flex items-start gap-2 text-sm text-zinc-700 dark:text-zinc-300"
                        >
                          <Check className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {page.ctaAction === 'whatsapp' && page.ctaText.trim() ? (
                      <a
                        href={pageWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold rounded-md transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{page.ctaText}</span>
                      </a>
                    ) : null}

                    {page.ctaAction === 'join' && page.ctaText.trim() ? (
                      <button
                        type="button"
                        onClick={() => onOpenJoin()}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold rounded-md transition-colors"
                      >
                        <span>{page.ctaText}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => onNavigate(`page:${page.slug}`)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-zinc-300 dark:border-white/15 hover:border-zinc-500 dark:hover:border-white/35 text-xs font-semibold text-zinc-900 dark:text-white rounded-md transition-colors"
                    >
                      <span>Read More</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#EF4444]" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
