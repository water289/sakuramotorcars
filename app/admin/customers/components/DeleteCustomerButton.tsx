'use client';

import { useState } from 'react';
import { Delete } from 'lucide-react';

export function DeleteCustomerButton({ customerId, name }: { customerId: string; name: string }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <form
      action={`/admin/customers/${customerId}/delete`}
      method="POST"
      onSubmit={(e) => {
        if (!confirming) {
          e.preventDefault();
          setConfirming(true);
        }
      }}
    >
      <button
        type="submit"
        className="ml-2 p-2 text-[#E8789A] hover:text-[#F2A5BF] transition-colors duration-200"
        title="Delete"
        disabled={confirming}
      >
        {confirming ? 'Confirm?' : <Delete size={16} />}
      </button>
    </form>
  );
}
