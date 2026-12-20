import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { orders as getOrdersCollection, wishlists as getWishlistsCollection, users as getUsersCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account');

  const userId = new ObjectId(user.id);

  const [ordersCollection, wishlistsCollection, usersCollection] = await Promise.all([
    getOrdersCollection(),
    getWishlistsCollection(),
    getUsersCollection(),
  ]);

  const [orderCount, wishlistCount, userDoc] = await Promise.all([
    ordersCollection.countDocuments({ userId }),
    wishlistsCollection.countDocuments({ userId }),
    usersCollection.findOne({ _id: userId }),
  ]);

  const memberSince = userDoc?.createdAt
    ? new Date(userDoc.createdAt).toLocaleDateString('en-GB', { year: 'numeric', month: 'long' })
    : '—';

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="mb-12">
          <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#E8789A] uppercase">Account</span>
          <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">My Account</h1>
          <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">Manage your profile, orders, and preferences.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-3 hidden lg:block">
            <nav className="space-y-1">
              <Link href="/account" className="block px-4 py-3 text-[#F0EEE9] text-xs tracking-[0.2em] uppercase border-l-2 border-[#E8789A] bg-[#111218]/50">Overview</Link>
              <Link href="/account/orders" className="block px-4 py-3 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#F0EEE9] transition-colors duration-200">Orders</Link>
              <Link href="/account/wishlist" className="block px-4 py-3 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#F0EEE9] transition-colors duration-200">Wishlist</Link>
              <Link href="/account/profile" className="block px-4 py-3 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#F0EEE9] transition-colors duration-200">Profile</Link>
            </nav>
          </aside>

          {/* Main content */}
          <div className="lg:col-span-9">
            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
              <h2 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-6">Overview</h2>
              <p className="text-[#8A8FA0] text-sm">Welcome to your Sakura Motor Cars account. From here you can view your orders, manage your wishlist, and update your profile.</p>
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#1C1E26] p-6 rounded-[1px] border border-white/5">
                  <p className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Total orders</p>
                  <p className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9]">{orderCount}</p>
                </div>
                <div className="bg-[#1C1E26] p-6 rounded-[1px] border border-white/5">
                  <p className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Wishlist</p>
                  <p className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9]">{wishlistCount}</p>
                </div>
                <div className="bg-[#1C1E26] p-6 rounded-[1px] border border-white/5">
                  <p className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Member since</p>
                  <p className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9]">{memberSince}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
