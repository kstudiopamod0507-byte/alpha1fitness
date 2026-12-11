import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import {
  RevealUp,
  SCROLL_REVEAL_EASE,
  SCROLL_REVEAL_VIEWPORT,
} from '../components/RevealUp';
import { SafeImage } from '../components/SafeImage';
import { useGymData } from '../context/GymDataContext';
import { ShopItem } from '../types';
import { formatRs } from '../utils/whatsapp';

interface ShopPageProps {
  onOrderItem: (item: ShopItem) => void;
}

export function ShopPage({ onOrderItem }: ShopPageProps) {
  const { shopItems } = useGymData();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(shopItems.map((item) => item.category)));
    return ['All', ...unique];
  }, [shopItems]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return shopItems;
    return shopItems.filter((item) => item.category === selectedCategory);
  }, [shopItems, selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <RevealUp
        distance={10}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-200 dark:border-white/10 pb-8"
      >
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#DC2626] dark:text-[#EF4444]">
            Store
          </p>
          <h1
            className="font-display font-bold tracking-tight text-zinc-950 dark:text-white"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
          >
            Alpha Shop
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Tap any item to order via WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 dark:bg-[#121215] border border-zinc-200 dark:border-white/10 rounded-lg">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-[#DC2626] text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </RevealUp>

      {filteredItems.length === 0 ? (
        <div className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-12 text-center">
          <p className="text-zinc-600 dark:text-zinc-400 text-sm">
            No products found in this category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredItems.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SCROLL_REVEAL_VIEWPORT}
              transition={{ duration: 0.34, delay: (idx % 3) * 0.04, ease: SCROLL_REVEAL_EASE }}
              onClick={() => onOrderItem(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOrderItem(item);
                }
              }}
              className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg overflow-hidden cursor-pointer group hover:border-[#DC2626] dark:hover:border-white/25 transition-all duration-150 hover:-translate-y-0.5 flex flex-col shadow-xs"
            >
              <div className="aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-[#09090B]">
                <SafeImage
                  src={item.photoUrl}
                  alt={item.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                    <span>{item.category}</span>
                    <span
                      className={
                        item.inStock
                          ? 'text-zinc-700 dark:text-zinc-300'
                          : 'text-[#DC2626] dark:text-[#EF4444]'
                      }
                    >
                      {item.inStock ? 'In Stock' : 'Pre-Order'}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-zinc-950 dark:text-white mt-1.5">
                    {item.name}
                  </h2>
                  {item.description ? (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                      {item.description}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-white/10">
                  <span className="font-mono text-xl font-semibold text-[#DC2626] dark:text-[#EF4444] tabular-nums">
                    Rs. {formatRs(item.price)}
                  </span>
                  <span className="px-4 py-2 bg-[#DC2626] group-hover:bg-[#B91C1C] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0">
                    Order Item
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
