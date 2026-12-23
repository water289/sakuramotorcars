'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';

export function ReviewForm({ carId, orderId }: { carId: string; orderId?: string }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const { showToast } = useToast();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setMessage('Please select a rating.');
      setIsError(true);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ carId, rating, comment, orderId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || 'Failed to submit review.');
        setIsError(true);
        showToast(data.error || 'Failed to submit review.', 'error');
      } else {
        setMessage('Thank you! Your review has been submitted for moderation.');
        setIsError(false);
        setComment('');
        setRating(0);
        showToast('Thank you! Your review has been submitted.', 'success');
      }
    } catch {
      setMessage('Failed to submit review. Please try again.');
      setIsError(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex gap-1" role="group" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setRating(i)}
            aria-label={`${i} star${i > 1 ? 's' : ''}`}
            className={`p-1 ${i <= rating ? 'text-[#C9A96E]' : 'text-[#8A8FA0]/40'} hover:text-[#C9A96E] transition-colors`}
          >
            <Star size={24} fill={i <= rating ? 'currentColor' : 'none'} />
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience with this car…"
        rows={4}
        className="w-full bg-[#1C1E26] border border-white/10 text-[#F0EEE9] text-sm rounded-[1px] px-4 py-3 resize-none focus:outline-none focus:border-[#E8789A]/50"
        maxLength={1000}
      />
      <div className="flex items-center justify-between">
        <p className="text-[#8A8FA0] text-xs">{comment.length}/1000</p>
        <button
          type="submit"
          disabled={submitting}
          className="px-8 py-3 text-xs tracking-[0.2em] uppercase bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF] transition-colors duration-300 disabled:opacity-50"
        >
          {submitting ? 'Submitting…' : 'Submit Review'}
        </button>
      </div>
      {message && (
        <p className={`text-xs ${isError ? 'text-[#E8789A]' : 'text-[#6eb8c9]'}`} role="alert">
          {message}
        </p>
      )}
    </form>
  );
}
