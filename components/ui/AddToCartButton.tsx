'use client';

import { useToast } from '@/components/ui/Toast';

interface AddToCartButtonProps {
  carId: string;
  name: string;
  priceDollars: number;
  image: string;
}

export function AddToCartButton({ carId, name, priceDollars, image }: AddToCartButtonProps) {
  const { showToast } = useToast();

  const handleAdd = () => {
    const item = { carId, name, priceDollars, image, quantity: 1 };
    let cart: typeof item[] = [];
    try {
      cart = JSON.parse(localStorage.getItem('sakura_cart') || '[]') as typeof item[];
    } catch {}
    const existing = cart.find((i) => i.carId === carId);
    if (existing) {
      existing.quantity = (existing.quantity || 1) + 1;
    } else {
      cart.push(item);
    }
    localStorage.setItem('sakura_cart', JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent('sakura-cart-updated'));
    window.dispatchEvent(new CustomEvent('sakura-add-to-cart', { detail: item }));
    showToast(`${name} added to cart`, 'success');
  };

  return (
    <button
      type="button"
      onClick={handleAdd}
      className="flex-1 px-6 py-3 text-xs tracking-[0.25em] uppercase border border-[#8A8FA0]/40 text-[#8A8FA0] hover:border-[#E8789A] hover:text-[#E8789A] transition-all duration-300 text-center"
    >
      Add to Cart
    </button>
  );
}

