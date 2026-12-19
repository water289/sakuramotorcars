import Link from 'next/link';
import { Shield } from 'lucide-react';

export default function AdminPage() {
  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="mb-12">
          <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin Panel</span>
          <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Back Office</h1>
          <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">Manage cars, orders, customers, and analytics.</p>
        </div>

        <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
          <h2 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-6">Dashboard</h2>
          <p className="text-[#8A8FA0] text-sm mb-8">Coming soon in Phase 5. The admin panel will include cars management, order processing, customer administration, engagement tracking, requests handling, analytics, audit log, and settings.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link href="/admin/cars" className="group block p-6 bg-[#1C1E26] border border-white/5 rounded-[1px] hover:border-[#E8789A]/50 transition-colors duration-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase">Cars</span>
                <Shield size={18} className="text-[#C9A96E] group-hover:text-[#E8789A] transition-colors duration-200" />
              </div>
              <p className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9]">Catalogue</p>
            </Link>
            <Link href="/admin/orders" className="group block p-6 bg-[#1C1E26] border border-white/5 rounded-[1px] hover:border-[#E8789A]/50 transition-colors duration-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase">Orders</span>
                <Shield size={18} className="text-[#C9A96E] group-hover:text-[#E8789A] transition-colors duration-200" />
              </div>
              <p className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9]">Order Management</p>
            </Link>
            <Link href="/admin/customers" className="group block p-6 bg-[#1C1E26] border border-white/5 rounded-[1px] hover:border-[#E8789A]/50 transition-colors duration-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase">Customers</span>
                <Shield size={18} className="text-[#C9A96E] group-hover:text-[#E8789A] transition-colors duration-200" />
              </div>
              <p className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9]">Customer Admin</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
