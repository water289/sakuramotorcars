import type { Metadata } from 'next';
import { CartClient } from '@/components/cart/CartClient';

export const metadata: Metadata = {
  title: 'Shopping Cart — Sakura Motor Cars',
  description: 'Review your cart and complete your purchase.',
};

export default function CartPage() {
  return <CartClient />;
}
