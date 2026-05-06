'use client';
import { useEffect, useState } from 'react';

interface Petal {
  id: number;
  left: string;
  animationDuration: string;
  animationDelay: string;
  fontSize: string;
}

export function BlossomParticles() {
  const [petals, setPetals] = useState<Petal[]>([]);

  useEffect(() => {
    const generated: Petal[] = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      animationDuration: `${8 + Math.random() * 12}s`,
      animationDelay: `${Math.random() * 10}s`,
      fontSize: `${0.6 + Math.random() * 0.8}rem`,
    }));
    setPetals(generated);
  }, []);

  return (
    <>
      {petals.map((petal) => (
        <div
          key={petal.id}
          className="blossom-petal text-[#E8789A] opacity-40"
          style={{
            left: petal.left,
            animationDuration: petal.animationDuration,
            animationDelay: petal.animationDelay,
            fontSize: petal.fontSize,
          }}
          aria-hidden="true"
        >
          🌸
        </div>
      ))}
    </>
  );
}
