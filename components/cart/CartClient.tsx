'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/Toast';

interface CartItem {
  carId: string;
  name: string;
  priceDollars: number;
  quantity: number;
  image: string;
}

export function CartClient() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    try {
      const stored = localStorage.getItem('sakura_cart');
      if (stored) {
        const parsed = JSON.parse(stored) as CartItem[];
        setItems(parsed);
        setSubtotal(parsed.reduce((sum, item) => sum + item.priceDollars * item.quantity, 0));
      }
    } catch {}
    setLoaded(true);
  }, []);

  const vatRate = 0.2;
  const vat = Math.round(subtotal * vatRate * 100) / 100;
  const totalDollars = subtotal + vat;

  const handleRemove = (index: number) => {
    const next = [...items];
    next.splice(index, 1);
    setItems(next);
    localStorage.setItem('sakura_cart', JSON.stringify(next));
    setSubtotal(next.reduce((sum, item) => sum + item.priceDollars * item.quantity, 0));
    window.dispatchEvent(new CustomEvent('sakura-cart-updated'));
    showToast('Item removed from cart', 'info');
  };

  const handlePurchase = async () => {
    if (items.length === 0) return;
    setPurchasing(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          carId: items[0].carId,
          type: 'PURCHASE',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to create order.', 'error');
        setPurchasing(false);
        return;
      }
      localStorage.removeItem('sakura_cart');
      setItems([]);
      setSubtotal(0);
      window.dispatchEvent(new CustomEvent('sakura-cart-updated'));
      showToast(`Order ${data.orderRef} placed successfully`, 'success');
    } catch {
      showToast('Failed to create order. Please try again.', 'error');
    } finally {
      setPurchasing(false);
    }
  };

  if (!loaded) {
    return (
      <div className="bg-[#080808] min-h-screen flex items-center justify-center">
        <p className="text-[#8A8FA0] text-sm">Loading cart…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-[#080808] min-h-screen flex flex-col items-center justify-center py-24">
        <div className="text-center">
          <div className="text-[#E8789A]/30 mb-6">🛒</div>
          <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic mb-4">Your Cart is Empty</h1>
          <p className="text-[#8A8FA0] text-sm mb-8">Add cars to your cart to begin your journey.</p>
          <Link href="/browse" className="px-8 py-3 text-xs tracking-[0.25em] uppercase bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF] transition-colors duration-300">
            Browse Collection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="mb-12">
          <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#E8789A] uppercase">Shopping Cart</span>
          <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Your Cart</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8">
            <div className="bg-[#111218] border border-white/5 rounded-[1px] overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-6 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase">Vehicle</th>
                    <th className="text-left py-6 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase">Price</th>
                    <th className="text-center py-6 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase">Qty</th>
                    <th className="text-right py-6 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase">Total</th>
                    <th className="text-right py-6 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={item.carId} className="border-b border-white/5 last:border-0">
                      <td className="py-6 px-6 flex items-center gap-4">
                        <div className="relative w-20 h-14 rounded-[1px] overflow-hidden flex-shrink-0">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                            sizes="60px"
                          />
                        </div>
                        <div>
                          <p className="text-[#F0EEE9] text-sm font-medium">{item.name}</p>
                          <p className="text-[#8A8FA0] text-xs">Car ID: {item.carId}</p>
                        </div>
                      </td>
                      <td className="py-6 px-6 text-[#F0EEE9] text-sm">
                        €{item.priceDollars.toLocaleString('en-GB')}
                      </td>
                      <td className="py-6 px-6 text-center">
                        <input
                          type="number"
                          value={item.quantity}
                          min="1"
                          className="w-12 text-center text-xs bg-[#1C1E26] border border-white/10 rounded-[1px] text-[#F0EEE9] p-1"
                        />
                      </td>
                      <td className="py-6 px-6 text-right text-[#F0EEE9] text-sm">
                        €{(item.priceDollars * item.quantity).toLocaleString('en-GB')}
                      </td>
                      <td className="py-6 px-6 text-right">
                        <button
                          onClick={() => handleRemove(index)}
                          className="text-xs text-[#E8789A] hover:text-[#F2A5BF] transition-colors duration-200"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px] sticky top-24">
              <h3 className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#E8789A] uppercase mb-6">Order Summary</h3>

              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-sm">
                  <span className="text-[#8A8FA0]">Subtotal</span>
                  <span className="text-[#F0EEE9]">€{subtotal.toLocaleString('en-GB')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#8A8FA0]">VAT (20%)</span>
                  <span className="text-[#F0EEE9]">€{vat.toLocaleString('en-GB')}</span>
                </div>
                <div className="flex justify-between text-sm border-t border-white/10 pt-4">
                  <span className="text-[#F0EEE9] font-medium">Total</span>
                  <span className="text-[#C9A96E] font-medium">€{totalDollars.toLocaleString('en-GB')}</span>
                </div>
              </div>

              <button
                onClick={handlePurchase}
                disabled={purchasing}
                className="w-full px-8 py-3 text-xs tracking-[0.25em] uppercase bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {purchasing ? 'Processing…' : `Buy Now — €${totalDollars.toLocaleString('en-GB')}`}
              </button>

              <p className="text-[#8A8FA0] text-[0.6rem] tracking-[0.15em] uppercase mt-6">
                Secure payment &bull; Free delivery &bull; 14-day return
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
