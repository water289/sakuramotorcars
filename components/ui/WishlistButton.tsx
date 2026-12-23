'use client';

import { useState } from 'react';
import { Heart } from 'lucide-react';

export function WishlistButton({ carId, initialWishlisted = false }: { carId: string; initialWishlisted?: boolean }) {
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch('/api/wishlist/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ carId }),
      });
      const data = await res.json();
      if (res.ok) {
        setWishlisted(data.action === 'added');
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      className={`p-2 bg-[#080808]/80 backdrop-blur text-[#F0EEE9] hover:text-[#E8789A] transition-colors duration-200 rounded-[1px] border border-white/10 ${wishlisted ? 'text-[#E8789A]' : ''}`}
    >
      <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
    </button>
  );
}
