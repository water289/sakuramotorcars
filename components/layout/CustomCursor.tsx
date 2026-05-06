'use client';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';

export function CustomCursor() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 500, damping: 28 });
  const springY = useSpring(y, { stiffness: 500, damping: 28 });
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const move = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      if (!visible) setVisible(true);
    };

    const addHover = () => {
      document.querySelectorAll('a, button, [data-cursor-hover]').forEach((el) => {
        el.addEventListener('mouseenter', () => setHovered(true));
        el.addEventListener('mouseleave', () => setHovered(false));
      });
    };

    window.addEventListener('mousemove', move);
    addHover();

    const observer = new MutationObserver(addHover);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('mousemove', move);
      observer.disconnect();
    };
  }, [x, y, visible]);

  return (
    <motion.div
      style={{ left: springX, top: springY, opacity: visible ? 1 : 0 }}
      animate={{
        scale: hovered ? 2.5 : 1,
        backgroundColor: hovered ? '#E8789A33' : 'transparent',
      }}
      transition={{ scale: { duration: 0.2 }, backgroundColor: { duration: 0.2 } }}
      className="pointer-events-none fixed z-[9999] w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E8789A] mix-blend-difference hidden md:block"
    />
  );
}
