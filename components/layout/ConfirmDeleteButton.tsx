'use client';

import { useState } from 'react';
import { Delete } from 'lucide-react';
import { ConfirmDialog } from '@/components/layout/ConfirmDialog';

interface ConfirmDeleteButtonProps {
  itemId: string;
  itemName: string;
  onDelete: (id: string) => Promise<void>;
  title?: string;
}

export function ConfirmDeleteButton({
  itemId,
  itemName,
  onDelete,
  title = 'Delete item',
}: ConfirmDeleteButtonProps) {
  const [open, setOpen] = useState(false);

  const handleConfirm = async () => {
    await onDelete(itemId);
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="p-2 text-[#E8789A] hover:text-[#F2A5BF] transition-colors duration-200"
        title="Delete"
      >
        <Delete size={16} />
      </button>
      <ConfirmDialog
        isOpen={open}
        onConfirm={handleConfirm}
        onCancel={() => setOpen(false)}
        title={title}
        description={`Delete "${itemName}"? This cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
      />
    </>
  );
}
