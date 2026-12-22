'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onConfirm,
  onCancel,
  title = 'Confirm action',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        className="fixed inset-0 bg-[#080808]/80 backdrop-blur-sm"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div
        className="relative w-full max-w-md mx-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px] text-center">
          <h2
            id="confirm-dialog-title"
            className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic tracking-tight mb-2"
          >
            {title}
          </h2>
          {description && (
            <p className="text-[#8A8FA0] text-sm leading-relaxed mb-6">{description}</p>
          )}
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-8 py-3 text-xs tracking-[0.2em] uppercase border border-[#8A8FA0]/40 text-[#8A8FA0] hover:border-[#E8789A] hover:text-[#E8789A] transition-all duration-300"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={`px-8 py-3 text-xs tracking-[0.2em] uppercase ${destructive ? 'text-[#E8789A] hover:text-[#F2A5BF]' : 'text-[#C9A96E] hover:text-[#E5B98A]'} transition-all duration-300`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="absolute top-4 right-4 text-[#8A8FA0] hover:text-[#F0EEE9] transition-colors duration-200"
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
