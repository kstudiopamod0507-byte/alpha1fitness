import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import {
  RevealUp,
  SCROLL_REVEAL_EASE,
  SCROLL_REVEAL_VIEWPORT,
} from '../components/RevealUp';
import { SafeImage } from '../components/SafeImage';
import { useGymData } from '../context/GymDataContext';
import { GalleryItem } from '../types';

export function GalleryPage() {
  const { galleryItems } = useGymData();
  const [category, setCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(galleryItems.map((g) => g.category)));
    return ['All', ...unique];
  }, [galleryItems]);

  const filtered = useMemo(() => {
    if (category === 'All') return galleryItems;
    return galleryItems.filter((g) => g.category === category);
  }, [galleryItems, category]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <RevealUp
        distance={10}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-200 dark:border-white/10 pb-8"
      >
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#DC2626] dark:text-[#EF4444]">
            Photos
          </p>
          <h1
            className="font-display font-bold tracking-tight text-zinc-950 dark:text-white"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
          >
            Gym Gallery
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Floor, weights, and training zones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 dark:bg-[#121215] border border-zinc-200 dark:border-white/10 rounded-lg">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#DC2626] text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </RevealUp>

      {filtered.length === 0 ? (
        <div className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-12 text-center">
          <p className="text-zinc-600 dark:text-zinc-400 text-sm">
            No photos in this category yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((photo, idx) => (
            <motion.button
              key={photo.id}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SCROLL_REVEAL_VIEWPORT}
              transition={{ duration: 0.34, delay: (idx % 3) * 0.04, ease: SCROLL_REVEAL_EASE }}
              onClick={() => setLightboxItem(photo)}
              className="group relative border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg overflow-hidden text-left hover:border-[#DC2626] dark:hover:border-white/25 transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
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
                  <p className="text-xs font-medium text-[#DC2626] dark:text-[#EF4444]">
                    {photo.category}
                  </p>
                  <h2 className="text-sm font-semibold text-zinc-950 dark:text-white truncate mt-0.5">
                    {photo.title}
                  </h2>
                </div>
                <span className="text-xs text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white shrink-0">
                  Expand
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {lightboxItem ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full border border-zinc-200 dark:border-white/15 bg-white dark:bg-[#121215] rounded-lg overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-200 dark:border-white/10">
                <div>
                  <span className="text-xs font-medium text-[#DC2626] dark:text-[#EF4444]">
                    {lightboxItem.category}
                  </span>
                  <h3 className="text-base font-semibold text-zinc-950 dark:text-white">
                    {lightboxItem.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxItem(null)}
                  aria-label="Close photo preview"
                  className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white rounded-md"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="bg-black max-h-[78vh] flex items-center justify-center overflow-hidden">
                <SafeImage
                  src={lightboxItem.photoUrl}
                  alt={lightboxItem.title}
                  className="w-full max-h-[78vh] object-contain"
                />
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
