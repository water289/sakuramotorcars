import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { cars as getCarsCollection, orders as getOrdersCollection, users as getUsersCollection, contactMessages as getContactMessagesCollection, units as getUnitsCollection, reviews as getReviewsCollection, testDrives as getTestDrivesCollection, commissions as getCommissionsCollection, subscribers as getSubscribersCollection, auditLogs as getAuditLogsCollection, settings as getSettingsCollection } from '@/lib/db';
import { Shield, Truck, CreditCard, Users, Mail, Car, Star, Calendar, Palette, Newspaper, FileText, Settings } from 'lucide-react';

export default async function AdminPage() {
  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin');

  const [carsCollection, ordersCollection, usersCollection, contactCollection, unitsCollection, reviewsCollection, testDrivesCollection, commissionsCollection, subscribersCollection, auditLogsCollection, settingsCollection] = await Promise.all([
    getCarsCollection(),
    getOrdersCollection(),
    getUsersCollection(),
    getContactMessagesCollection(),
    getUnitsCollection(),
    getReviewsCollection(),
    getTestDrivesCollection(),
    getCommissionsCollection(),
    getSubscribersCollection(),
    getAuditLogsCollection(),
    getSettingsCollection(),
  ]);

  const [carCount, orderCount, customerCount, pendingOrderCount, newMessageCount, unitCount, reviewCount, testDriveCount, commissionCount, subscriberCount, auditLogCount, settingsCount] = await Promise.all([
    carsCollection.countDocuments({}),
    ordersCollection.countDocuments({}),
    usersCollection.countDocuments({ role: 'customer' }),
    ordersCollection.countDocuments({ status: 'pending' }),
    contactCollection.countDocuments({ status: 'new' }),
    unitsCollection.countDocuments({}),
    reviewsCollection.countDocuments({}),
    testDrivesCollection.countDocuments({}),
    commissionsCollection.countDocuments({}),
    subscribersCollection.countDocuments({}),
    auditLogsCollection.countDocuments({}),
    settingsCollection.countDocuments({}),
  ]);

  const statCards = [
    { title: 'Cars in Catalogue', value: carCount, icon: Shield, color: '#C9A96E', href: '/admin/cars', label: 'Manage catalogue' },
    { title: 'Total Orders', value: orderCount, icon: CreditCard, color: '#6eb8c9', href: '/admin/orders', label: 'View all orders' },
    { title: 'Customers', value: customerCount, icon: Users, color: '#E8789A', href: '/admin/customers', label: 'Manage customers' },
    { title: 'Pending Orders', value: pendingOrderCount, icon: Truck, color: '#F2A5BF', href: '/admin/orders', label: 'Needs attention' },
    { title: 'New Messages', value: newMessageCount, icon: Mail, color: '#8A8FA0', href: '/admin/messages', label: 'Unread inquiries' },
    { title: 'Fleet Units', value: unitCount, icon: Car, color: '#C9A96E', href: '/admin/units', label: 'Manage fleet' },
    { title: 'Reviews', value: reviewCount, icon: Star, color: '#6eb8c9', href: '/admin/reviews', label: 'Moderate reviews' },
    { title: 'Test Drives', value: testDriveCount, icon: Calendar, color: '#E8789A', href: '/admin/test-drives', label: 'View requests' },
    { title: 'Commissions', value: commissionCount, icon: Palette, color: '#F2A5BF', href: '/admin/commissions', label: 'View commissions' },
    { title: 'Subscribers', value: subscriberCount, icon: Newspaper, color: '#8A8FA0', href: '/admin/subscribers', label: 'View subscribers' },
    { title: 'Audit Log', value: auditLogCount, icon: FileText, color: '#C9A96E', href: '/admin/audit-log', label: 'View audit log' },
    { title: 'Settings', value: settingsCount, icon: Settings, color: '#6eb8c9', href: '/admin/settings', label: 'View settings' },
  ];

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="mb-12">
          <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin Panel</span>
          <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Back Office</h1>
          <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">Manage cars, orders, customers, and inquiries.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {statCards.map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className="group block bg-[#111218] border border-white/5 p-8 rounded-[1px] hover:border-[#E8789A]/50 transition-colors duration-200"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase">{card.title}</span>
                  <p className="font-[Cormorant_Garamond,serif] text-4xl text-[#F0EEE9] italic mt-2">{card.value}</p>
                </div>
                <card.icon size={20} className={`text-[#8A8FA0] group-hover:text-[#E8789A] transition-colors duration-200`} />
              </div>
              <p className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase">{card.label}</p>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
              <h2 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-6">Quick Actions</h2>
              <div className="space-y-3">
                <Link href="/admin/cars/new" className="block px-6 py-4 bg-[#1C1E26] border border-white/5 rounded-[1px] hover:border-[#E8789A]/50 transition-colors duration-200">
                  <span className="text-[#F0EEE9] text-xs tracking-[0.2em] uppercase font-medium">Add New Car</span>
                </Link>
                <Link href="/admin/orders" className="block px-6 py-4 bg-[#1C1E26] border border-white/5 rounded-[1px] hover:border-[#E8789A]/50 transition-colors duration-200">
                  <span className="text-[#F0EEE9] text-xs tracking-[0.2em] uppercase font-medium">Review Orders</span>
                </Link>
                <Link href="/admin/customers" className="block px-6 py-4 bg-[#1C1E26] border border-white/5 rounded-[1px] hover:border-[#E8789A]/50 transition-colors duration-200">
                  <span className="text-[#F0EEE9] text-xs tracking-[0.2em] uppercase font-medium">Browse Customers</span>
                </Link>
                <Link href="/admin/query" className="block px-6 py-4 bg-[#1C1E26] border border-white/5 rounded-[1px] hover:border-[#E8789A]/50 transition-colors duration-200">
                  <span className="text-[#F0EEE9] text-xs tracking-[0.2em] uppercase font-medium">Query Panel</span>
                </Link>
                <Link href="/admin/wishlists" className="block px-6 py-4 bg-[#1C1E26] border border-white/5 rounded-[1px] hover:border-[#E8789A]/50 transition-colors duration-200">
                  <span className="text-[#F0EEE9] text-xs tracking-[0.2em] uppercase font-medium">View Wishlists</span>
                </Link>
                <Link href="/admin/analytics" className="block px-6 py-4 bg-[#1C1E26] border border-white/5 rounded-[1px] hover:border-[#E8789A]/50 transition-colors duration-200">
                  <span className="text-[#F0EEE9] text-xs tracking-[0.2em] uppercase font-medium">Analytics</span>
                </Link>
                <Link href="/admin/settings" className="block px-6 py-4 bg-[#1C1E26] border border-white/5 rounded-[1px] hover:border-[#E8789A]/50 transition-colors duration-200">
                  <span className="text-[#F0EEE9] text-xs tracking-[0.2em] uppercase font-medium">Edit Settings</span>
                </Link>
              </div>
            </div>
          </div>
          <div className="lg:col-span-1">
            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
              <h2 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-6">System</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                  <span className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase">Environment</span>
                  <span className="text-[#F0EEE9] text-xs">Development</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                  <span className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase">Database</span>
                  <span className="text-[#F0EEE9] text-xs">Connected</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                  <span className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase">Session</span>
                  <span className="text-[#F0EEE9] text-xs">Authenticated</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
