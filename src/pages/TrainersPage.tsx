import { motion } from 'motion/react';
import {
  RevealUp,
  SCROLL_REVEAL_EASE,
  SCROLL_REVEAL_VIEWPORT,
} from '../components/RevealUp';
import { SafeImage } from '../components/SafeImage';
import { useGymData } from '../context/GymDataContext';

interface TrainersPageProps {
  onOpenJoin: () => void;
}

export function TrainersPage({ onOpenJoin }: TrainersPageProps) {
  const { trainers } = useGymData();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <RevealUp
        distance={10}
        className="border-b border-zinc-200 dark:border-white/10 pb-8"
      >
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#DC2626] dark:text-[#EF4444]">
            Team
          </p>
          <h1
            className="font-display font-bold tracking-tight text-zinc-950 dark:text-white"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
          >
            Our Trainers
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Certified strength &amp; fitness coaches.
          </p>
        </div>
      </RevealUp>

      {trainers.length === 0 ? (
        <div className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg p-12 text-center">
          <p className="text-zinc-600 dark:text-zinc-400 text-sm">
            No trainers listed yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {trainers.map((trainer, idx) => (
            <motion.article
              key={trainer.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SCROLL_REVEAL_VIEWPORT}
              transition={{ duration: 0.34, delay: (idx % 3) * 0.05, ease: SCROLL_REVEAL_EASE }}
              className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] rounded-lg overflow-hidden flex flex-col group shadow-xs"
            >
              <div className="aspect-[3/4] overflow-hidden bg-zinc-100 dark:bg-[#09090B]">
                <SafeImage
                  src={trainer.photoUrl}
                  alt={trainer.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-xs font-medium text-[#DC2626] dark:text-[#EF4444]">
                    {trainer.role}
                  </p>
                  <h2 className="font-display text-3xl font-bold text-zinc-950 dark:text-white mt-1">
                    {trainer.name}
                  </h2>
                  {trainer.experience ? (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                      {trainer.experience}
                    </p>
                  ) : null}
                  {trainer.bio ? (
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 mt-3 leading-relaxed">
                      {trainer.bio}
                    </p>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={onOpenJoin}
                  className="w-full py-2.5 px-4 border border-zinc-300 dark:border-white/15 hover:border-[#DC2626] dark:hover:border-[#DC2626] hover:bg-[#DC2626] dark:hover:bg-[#DC2626] text-zinc-900 dark:text-white hover:text-white text-sm font-semibold rounded-md transition-colors duration-150"
                >
                  Train with {trainer.name.split(' ')[0]}
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
