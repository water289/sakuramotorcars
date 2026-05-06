'use client';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'ghost' | 'filled' | 'gold';
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  disabled?: boolean;
}

export function Button({
  children,
  variant = 'ghost',
  href,
  onClick,
  type = 'button',
  className,
  disabled,
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 px-8 py-3 text-sm tracking-[0.15em] uppercase font-medium transition-all duration-300 relative overflow-hidden group';

  const variants = {
    ghost:
      'border border-[#E8789A] text-[#F0EEE9] hover:bg-[#E8789A] hover:text-[#080808]',
    filled:
      'bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF]',
    gold:
      'border border-[#C9A96E] text-[#C9A96E] hover:bg-[#C9A96E] hover:text-[#080808]',
  };

  const classes = cn(base, variants[variant], className);

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(classes, disabled && 'opacity-50 pointer-events-none')}
    >
      {children}
    </button>
  );
}
