'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User, ShoppingCart } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';

const navLinks = [
  { label: 'Models', href: '/models' },
  { label: 'Browse', href: '/browse' },
  { label: 'Heritage', href: '/heritage' },
  { label: 'Bespoke', href: '/bespoke' },
  { label: 'Experience', href: '/experience' },
  { label: 'Contact', href: '/contact' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [lastY, setLastY] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [session, setSession] = useState<{ authenticated: boolean; userId?: string; role?: string } | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const { showToast } = useToast();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 80);
      setHidden(y > lastY && y > 200);
      setLastY(y);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastY]);

  useEffect(() => {
    let mounted = true;
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((data) => { if (mounted) setSession(data); })
      .catch(() => { if (mounted) setSession({ authenticated: false }); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const updateCartCount = () => {
      try {
        const stored = localStorage.getItem('sakura_cart');
        if (stored) {
          const parsed = JSON.parse(stored) as { quantity?: number }[];
          setCartCount(parsed.reduce((sum, item) => sum + (item.quantity || 1), 0));
        } else {
          setCartCount(0);
        }
      } catch {
        setCartCount(0);
      }
    };
    updateCartCount();
    window.addEventListener('sakura-cart-updated', updateCartCount);
    return () => window.removeEventListener('sakura-cart-updated', updateCartCount);
  }, []);

  const isAuthenticated = session?.authenticated === true;
  const isAdmin = session?.role === 'admin';

  const handleLogout = async () => {
    setAccountOpen(false);
    await fetch('/api/auth/logout', { method: 'POST' });
    showToast('Signed out successfully', 'success');
    router.push('/');
    router.refresh();
  };

  return (
    <>
      <motion.header
        animate={{ y: hidden && !mobileOpen && !accountOpen ? '-100%' : '0%' }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-[1000] transition-all duration-500 ${
          scrolled
            ? 'bg-[rgba(8,8,8,0.88)] backdrop-blur-[20px] border-b border-white/5'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex flex-col leading-none group" aria-label="Sakura Motor Cars Home">
            <span className="font-[Noto_Serif_JP,serif] text-2xl text-[#F0EEE9] group-hover:text-[#E8789A] transition-colors duration-300">
              桜
            </span>
            <span className="font-[Cormorant_Garamond,serif] text-sm tracking-[0.35em] text-[#F0EEE9] font-light leading-none">
              SAKURA
            </span>
            <span className="font-[Tenor_Sans,sans-serif] text-[0.45rem] tracking-[0.3em] text-[#8A8FA0] leading-none mt-0.5">
              MOTOR CARS
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-10" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-xs tracking-[0.2em] uppercase transition-colors duration-300 relative group ${
                  pathname === link.href
                    ? 'text-[#E8789A]'
                    : 'text-[#8A8FA0] hover:text-[#F0EEE9]'
                }`}
              >
                {link.label}
                {pathname === link.href && (
                  <span className="absolute -bottom-1 left-0 right-0 h-px bg-[#E8789A]" />
                )}
                <span className="absolute -bottom-1 left-0 right-0 h-px bg-[#E8789A] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
              </Link>
            ))}
            {isAdmin && (
              <Link
                href="/admin"
                className="text-xs tracking-[0.2em] uppercase transition-colors duration-300 relative group text-[#C9A96E] hover:text-[#F0EEE9]"
              >
                Admin
                <span className="absolute -bottom-1 left-0 right-0 h-px bg-[#C9A96E] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
              </Link>
            )}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setAccountOpen(!accountOpen)}
                  className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#F0EEE9] hover:text-[#E8789A] transition-colors duration-300"
                  aria-label="Account menu"
                >
                  <User size={16} />
                  <span>Account</span>
                </button>
                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-[#111218] border border-white/5 p-3 rounded-[1px] shadow-2xl z-[1001]">
                    <Link
                      href="/account"
                      onClick={() => setAccountOpen(false)}
                      className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#8A8FA0] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                    >
                      My Account
                    </Link>
                    <div className="text-[Tenor_Sans,sans-serif] text-[0.55rem] tracking-[0.2em] text-[#8A8FA0] uppercase mb-3 px-1">Account</div>
                    <Link
                      href="/account/orders"
                      onClick={() => setAccountOpen(false)}
                      className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#8A8FA0] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                    >
                      Orders
                    </Link>
                    <Link
                      href="/account/wishlist"
                      onClick={() => setAccountOpen(false)}
                      className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#8A8FA0] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                    >
                      Wishlist
                    </Link>
                    <Link
                      href="/account/profile"
                      onClick={() => setAccountOpen(false)}
                      className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#8A8FA0] hover:text-[#F0EEE9] transition-colors duration-200"
                    >
                      Profile
                    </Link>
                    {isAdmin && (
                      <>
                        <div className="text-[Tenor_Sans,sans-serif] text-[0.55rem] tracking-[0.2em] text-[#8A8FA0] uppercase mb-3 px-1 mt-2">Admin</div>
                        <Link
                          href="/admin"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#C9A96E] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                        >
                          Dashboard
                        </Link>
                        <Link
                          href="/admin/cars"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#C9A96E] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                        >
                          Cars
                        </Link>
                        <Link
                          href="/admin/customers"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#C9A96E] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                        >
                          Customers
                        </Link>
                        <Link
                          href="/admin/orders"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#C9A96E] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                        >
                          Orders
                        </Link>
                        <Link
                          href="/admin/units"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#C9A96E] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                        >
                          Fleet Units
                        </Link>
                        <Link
                          href="/admin/reviews"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#C9A96E] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                        >
                          Reviews
                        </Link>
                        <Link
                          href="/admin/test-drives"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#C9A96E] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                        >
                          Test Drives
                        </Link>
                        <Link
                          href="/admin/commissions"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#C9A96E] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                        >
                          Commissions
                        </Link>
                        <Link
                          href="/admin/messages"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#C9A96E] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                        >
                          Messages
                        </Link>
                        <Link
                          href="/admin/wishlists"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#C9A96E] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                        >
                          Wishlists
                        </Link>
                        <Link
                          href="/admin/analytics"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#C9A96E] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                        >
                          Analytics
                        </Link>
                        <Link
                          href="/admin/query"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#C9A96E] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                        >
                          Query Panel
                        </Link>
                        <Link
                          href="/admin/settings"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#C9A96E] hover:text-[#F0EEE9] transition-colors duration-200 border-b border-white/5 pb-3 mb-3"
                        >
                          Settings
                        </Link>
                        <Link
                          href="/admin/audit-log"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#C9A96E] hover:text-[#F0EEE9] transition-colors duration-200"
                        >
                          Audit Log
                        </Link>
                      </>
                    )}
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-3 py-2 text-xs tracking-[0.2em] uppercase text-[#E8789A] hover:bg-[#E8789A]/10 transition-colors duration-200 mt-3 pt-3 border-t border-white/5"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="px-6 py-2.5 text-xs tracking-[0.2em] uppercase border border-[#E8789A] text-[#E8789A] hover:bg-[#E8789A] hover:text-[#080808] transition-all duration-300"
              >
                Sign in
              </Link>
            )}
          </nav>

          {/* CTA */}
          <div className="hidden lg:block flex items-center gap-3">
            <Link
              href="/experience"
              className="px-6 py-2.5 text-xs tracking-[0.2em] uppercase border border-[#E8789A] text-[#E8789A] hover:bg-[#E8789A] hover:text-[#080808] transition-all duration-300 whitespace-nowrap"
            >
              Book a Visit
            </Link>
            <Link
              href="/cart"
              className="relative px-6 py-2.5 text-xs tracking-[0.2em] uppercase border border-[#C9A96E] text-[#C9A96E] hover:bg-[#C9A96E] hover:text-[#080808] transition-all duration-300 flex items-center gap-2 whitespace-nowrap"
            >
              <ShoppingCart size={14} className="shrink-0" />
              Cart {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#E8789A] text-[#080808] text-[0.5rem] font-bold px-1.5 py-0.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>

          {/* Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden text-[#F0EEE9] p-2"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </motion.header>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[999] bg-[#080808] flex flex-col pt-32 px-8 pb-12"
          >
            <nav className="flex flex-col gap-6 flex-1">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.4 }}
                >
                  <Link
                    href={link.href}
                    className="font-[Cormorant_Garamond,serif] text-4xl text-[#F0EEE9] hover:text-[#E8789A] transition-colors duration-300 italic"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: navLinks.length * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/admin"
                    className="font-[Cormorant_Garamond,serif] text-4xl text-[#C9A96E] italic"
                  >
                    Admin Dashboard
                  </Link>
                </motion.div>
              )}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + 1) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/admin/cars"
                    className="font-[Cormorant_Garamond,serif] text-4xl text-[#C9A96E] italic"
                  >
                    Admin Cars
                  </Link>
                </motion.div>
              )}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + 2) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/admin/orders"
                    className="font-[Cormorant_Garamond,serif] text-4xl text-[#C9A96E] italic"
                  >
                    Admin Orders
                  </Link>
                </motion.div>
              )}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + 3) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/admin/customers"
                    className="font-[Cormorant_Garamond,serif] text-4xl text-[#C9A96E] italic"
                  >
                    Admin Customers
                  </Link>
                </motion.div>
              )}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + 4) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/admin/units"
                    className="font-[Cormorant_Garamond,serif] text-3xl text-[#C9A96E] italic"
                  >
                    Fleet Units
                  </Link>
                </motion.div>
              )}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + 5) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/admin/reviews"
                    className="font-[Cormorant_Garamond,serif] text-3xl text-[#C9A96E] italic"
                  >
                    Reviews
                  </Link>
                </motion.div>
              )}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + 6) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/admin/test-drives"
                    className="font-[Cormorant_Garamond,serif] text-3xl text-[#C9A96E] italic"
                  >
                    Test Drives
                  </Link>
                </motion.div>
              )}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + 7) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/admin/commissions"
                    className="font-[Cormorant_Garamond,serif] text-3xl text-[#C9A96E] italic"
                  >
                    Commissions
                  </Link>
                </motion.div>
              )}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + 8) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/admin/messages"
                    className="font-[Cormorant_Garamond,serif] text-3xl text-[#C9A96E] italic"
                  >
                    Messages
                  </Link>
                </motion.div>
              )}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + 9) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/admin/wishlists"
                    className="font-[Cormorant_Garamond,serif] text-3xl text-[#C9A96E] italic"
                  >
                    Wishlists
                  </Link>
                </motion.div>
              )}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + 10) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/admin/analytics"
                    className="font-[Cormorant_Garamond,serif] text-3xl text-[#C9A96E] italic"
                  >
                    Analytics
                  </Link>
                </motion.div>
              )}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + 11) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/admin/query"
                    className="font-[Cormorant_Garamond,serif] text-3xl text-[#C9A96E] italic"
                  >
                    Query Panel
                  </Link>
                </motion.div>
              )}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + 12) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/admin/settings"
                    className="font-[Cormorant_Garamond,serif] text-3xl text-[#C9A96E] italic"
                  >
                    Settings
                  </Link>
                </motion.div>
              )}
              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + 13) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/admin/audit-log"
                    className="font-[Cormorant_Garamond,serif] text-3xl text-[#C9A96E] italic"
                  >
                    Audit Log
                  </Link>
                </motion.div>
              )}
              {isAuthenticated && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + (isAdmin ? 4 : 0)) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/account"
                    className="font-[Cormorant_Garamond,serif] text-4xl text-[#E8789A] italic"
                  >
                    My Account
                  </Link>
                </motion.div>
              )}
              {isAuthenticated && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + (isAdmin ? 4 : 0) + 1) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/account/orders"
                    className="font-[Cormorant_Garamond,serif] text-4xl text-[#E8789A] italic"
                  >
                    My Orders
                  </Link>
                </motion.div>
              )}
              {isAuthenticated && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + (isAdmin ? 4 : 0) + 2) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/account/wishlist"
                    className="font-[Cormorant_Garamond,serif] text-4xl text-[#E8789A] italic"
                  >
                    My Wishlist
                  </Link>
                </motion.div>
              )}
              {isAuthenticated && (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + (isAdmin ? 4 : 0) + 3) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/account/profile"
                    className="font-[Cormorant_Garamond,serif] text-4xl text-[#E8789A] italic"
                  >
                    My Profile
                  </Link>
                </motion.div>
              )}
              {isAuthenticated ? (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + (isAdmin ? 4 : 0) + 4) * 0.08, duration: 0.4 }}
                >
                  <button
                    onClick={handleLogout}
                    className="font-[Cormorant_Garamond,serif] text-4xl text-[#E8789A] italic text-left"
                  >
                    Sign out
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (navLinks.length + (isAdmin ? 4 : 0) + 4) * 0.08, duration: 0.4 }}
                >
                  <Link
                    href="/login"
                    className="font-[Cormorant_Garamond,serif] text-4xl text-[#E8789A] italic"
                  >
                    Sign in
                  </Link>
                </motion.div>
              )}
              <Link
                href="/experience"
                className="font-[Cormorant_Garamond,serif] text-4xl text-[#E8789A] italic"
              >
                Book a Visit
              </Link>
            </nav>
            <div className="border-t border-white/10 pt-6 mt-6">
              <p className="text-[#8A8FA0] text-xs tracking-widest uppercase mb-2">8 Avenue Montaigne, 75008 Paris</p>
              <p className="text-[#8A8FA0] text-xs tracking-widest">+33 1 44 72 88 00</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
