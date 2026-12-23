import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { reviews as getReviewsCollection, cars as getCarsCollection, users as getUsersCollection } from '@/lib/db';
import { updateReviewStatusAction } from '@/lib/actions/requests';
import { ObjectId } from 'mongodb';

export const metadata: Metadata = { title: 'Reviews Moderation' };

type ReviewDoc = {
  _id: ObjectId;
  userId: ObjectId;
  carId: ObjectId;
  orderId?: ObjectId;
  rating: number;
  comment?: string;
  status: string;
  createdAt: Date;
};

type UserDoc = { _id: ObjectId; name?: { first?: string; last?: string }; email?: string };
type CarDoc = { _id: ObjectId; name?: string };

export default async function AdminReviewsPage() {
  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/reviews');

  const reviewCollection = await getReviewsCollection();
  const carCollection = await getCarsCollection();
  const userCollection = await getUsersCollection();

  let reviewDocs: ReviewDoc[] = [];
  try {
    reviewDocs = (await reviewCollection.find({}).sort({ createdAt: -1 }).limit(200).toArray()) as ReviewDoc[];
  } catch {
    reviewDocs = [];
  }
  const userIds = [...new Set(reviewDocs.map((r) => r.userId.toString()))];
  const carIds = [...new Set(reviewDocs.map((r) => r.carId.toString()))];
  let users: UserDoc[] = [];
  let cars: CarDoc[] = [];
  try {
    users = await userCollection.find({ _id: { $in: userIds.map((id) => new ObjectId(id)) } }).toArray() as unknown as UserDoc[];
  } catch {
    users = [];
  }
  try {
    cars = await carCollection.find({ _id: { $in: carIds.map((id) => new ObjectId(id)) } }).toArray() as unknown as CarDoc[];
  } catch {
    cars = [];
  }
  const userMap = new Map(users.map((u: UserDoc) => [u._id.toString(), u]));
  const carMap = new Map(cars.map((c: CarDoc) => [c._id.toString(), c]));

  const statusStyles: Record<string, string> = {
    pending: 'bg-amber-500/10 text-amber-400',
    approved: 'bg-[#6eb8c9]/10 text-[#6eb8c9]',
    hidden: 'bg-[#8A8FA0]/10 text-[#8A8FA0]',
  };

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Engagement</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Reviews</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">{reviewDocs.length} reviews on file.</p>
          </div>
          <Link href="/admin" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to dashboard
          </Link>
        </div>

        <div className="bg-[#111218] border border-white/5 rounded-[1px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Customer</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Car</th>
                  <th className="text-center py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Rating</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Comment</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Status</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Date</th>
                </tr>
              </thead>
              <tbody>
                {reviewDocs.map((review) => {
                  const customer = userMap.get(review.userId.toString());
                  const car = carMap.get(review.carId.toString());
                  return (
                    <tr key={review._id.toString()} className="border-b border-white/5 last:border-0 hover:bg-[#1C1E26]/40 transition-colors duration-200">
                      <td className="py-4 px-6">
                        <p className="text-[#F0EEE9] text-sm">{customer?.name?.first} {customer?.name?.last}</p>
                        <p className="text-[#8A8FA0] text-xs">{customer?.email}</p>
                      </td>
                      <td className="py-4 px-6 text-[#F0EEE9] text-sm">{car?.name ?? '—'}</td>
                      <td className="py-4 px-6 text-center text-[#C9A96E] text-sm">{'★'.repeat(review.rating)}</td>
                      <td className="py-4 px-6 text-[#8A8FA0] text-sm max-w-xs truncate">{review.comment ?? '—'}</td>
                      <td className="py-4 px-6">
                        <form action={async (formData) => { await updateReviewStatusAction(formData); }} className="flex items-center gap-2">
                          <input name="id" type="hidden" value={review._id.toString()} />
                          <select name="status" defaultValue={review.status} className="text-xs bg-[#1C1E26] border border-white/10 text-[#F0EEE9] rounded-[1px] px-2 py-1">
                            {['pending', 'approved', 'hidden'].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                          <button type="submit" className="text-[#E8789A] hover:text-[#F2A5BF] transition-colors text-xs">Save</button>
                        </form>
                      </td>
                      <td className="py-4 px-6 text-[#8A8FA0] text-sm">{new Date(review.createdAt).toLocaleDateString('en-GB')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
