import { motion } from 'motion/react';
import React from 'react';

export const SCROLL_REVEAL_EASE = [0.16, 1, 0.3, 1] as const;

export const SCROLL_REVEAL_VIEWPORT = {
  once: true,
  amount: 0.04,
} as const;

interface RevealUpProps {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
  className?: string;
}

export function RevealUp({
  children,
  delay = 0,
  distance = 12,
  className = '',
}: RevealUpProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SCROLL_REVEAL_VIEWPORT}
      transition={{
        duration: 0.36,
        delay,
        ease: SCROLL_REVEAL_EASE,
      }}
      className={`will-change-transform ${className}`.trim()}
    >
      {children}
    </motion.div>
  );
}
