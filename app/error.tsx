'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="bg-[#080808] min-h-screen flex flex-col items-center justify-center py-24 px-6">
      <div className="text-center">
        <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#E8789A] uppercase">Sakura Motor Cars</span>
        <h1 className="font-[Cormorant_Garamond,serif] text-8xl md:text-9xl text-[#F0EEE9] font-light italic mt-4">500</h1>
        <p className="font-[Cormorant_Garamond,serif] text-2xl text-[#8A8FA0] italic mt-4">Something went wrong.</p>
        <p className="text-[#8A8FA0] text-sm mt-6 max-w-md mx-auto">
          We encountered an unexpected error. Our team has been notified. Please try again or return to the home page.
        </p>
        <div className="flex gap-4 justify-center mt-10">
          <button
            onClick={reset}
            className="px-8 py-3 text-xs tracking-[0.25em] uppercase bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF] transition-colors duration-300"
          >
            Try Again
          </button>
          <Link href="/" className="px-8 py-3 text-xs tracking-[0.25em] uppercase border border-[#8A8FA0]/40 text-[#8A8FA0] hover:border-[#E8789A] hover:text-[#E8789A] transition-all duration-300">
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
