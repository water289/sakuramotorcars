'use client';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';

interface AnimatedRevealProps {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'down';
  className?: string;
}

export function AnimatedReveal({
  children,
  delay = 0,
  direction = 'up',
  className,
}: AnimatedRevealProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const shouldReduce = useReducedMotion();

  const variants = {
    hidden: {
      opacity: 0,
      y: shouldReduce ? 0 : direction === 'up' ? 60 : -60,
    },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      ref={ref}
      variants={variants}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
