'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/components/ui/Toast';

const orderSchema = z.object({
  carId: z.string().min(1, 'Car ID required'),
  type: z.enum(['PURCHASE', 'RENTAL']),
  color: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

type OrderFormData = z.infer<typeof orderSchema>;

interface OrderFormProps {
  carId: string;
  name: string;
  purchaseDollars: number;
  rentPerDayDollars: number;
}

export function OrderForm({ carId, name, purchaseDollars, rentPerDayDollars }: OrderFormProps) {
  const { showToast } = useToast();
  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: { carId, type: 'PURCHASE', color: '' },
  });

  const onSubmit = async (data: OrderFormData) => {
    const formData = new FormData();
    formData.append('carId', data.carId);
    formData.append('type', data.type);
    if (data.color) formData.append('color', data.color);
    if (data.startDate) formData.append('startDate', data.startDate);
    if (data.endDate) formData.append('endDate', data.endDate);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          carId: data.carId,
          type: data.type,
          color: data.color || '',
          startDate: data.startDate || '',
          endDate: data.endDate || '',
        }),
      });
      const result = await res.json();
      if (!res.ok) {
        showToast(result.error || 'Failed to create order.', 'error');
        return;
      }
      showToast(`Order ${result.orderRef} placed successfully`, 'success');
      form.reset();
    } catch {
      showToast('Failed to create order. Please try again.', 'error');
    }
  };

  return (
    <section className="py-24 px-6 lg:px-12 bg-[#0d0d0d]">
      <div className="max-w-[1440px] mx-auto">
        <div className="bg-[#111218] border border-white/5 p-8 lg:p-12 rounded-[1px] max-w-2xl">
          <div className="space-y-6">
            <p className="text-[#E8789A] text-xs tracking-[0.3em] uppercase mb-2">Place an Order</p>
            <h2 className="font-[Cormorant_Garamond,serif] text-4xl text-[#F0EEE9] font-light italic mb-2">
              Order {name}
            </h2>
            <p className="text-[#8A8FA0] text-sm">
              {purchaseDollars > 0 ? `From €${purchaseDollars.toLocaleString('en-GB')}` : 'Pricing on request'}
              {rentPerDayDollars > 0 ? ` • €${rentPerDayDollars.toLocaleString('en-GB')}/day rental` : ''}
            </p>

            <form {...form.handleSubmit(onSubmit)} className="space-y-4">
              <input name="carId" type="hidden" value={carId} />

              <div className="space-y-3">
                <label className="block text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Order Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block border p-3 rounded-[1px] text-center cursor-pointer transition-colors">
                    <input
                      name="type"
                      type="radio"
                      value="PURCHASE"
                      defaultChecked
                      className="sr-only"
                    />
                    <span className="text-xs tracking-[0.2em] uppercase text-[#F0EEE9]">
                      Purchase
                    </span>
                  </label>
                  {rentPerDayDollars > 0 && (
                    <label className="block border p-3 rounded-[1px] text-center cursor-pointer transition-colors">
                      <input
                        name="type"
                        type="radio"
                        value="RENTAL"
                        className="sr-only"
                      />
                      <span className="text-xs tracking-[0.2em] uppercase text-[#F0EEE9]">
                        Rental
                      </span>
                    </label>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Colour</label>
                <input
                  name="color"
                  type="text"
                  placeholder="e.g. Obsidian Black"
                  className="sakura-input w-full px-4 py-3 text-sm"
                />
              </div>

              {rentPerDayDollars > 0 && (
                <div className="space-y-3">
                  <label className="block text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Rental Dates</label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[#8A8FA0] text-[0.6rem] tracking-[0.15em] uppercase mb-1">Start Date</label>
                      <input
                        name="startDate"
                        type="date"
                        className="sakura-input w-full px-4 py-3 text-sm"
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div>
                      <label className="block text-[#8A8FA0] text-[0.6rem] tracking-[0.15em] uppercase mb-1">End Date</label>
                      <input
                        name="endDate"
                        type="date"
                        className="sakura-input w-full px-4 py-3 text-sm"
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={form.formState.isSubmitting}
                className={`w-full px-8 py-3.5 text-xs tracking-[0.25em] uppercase font-medium transition-colors duration-300 ${
                  form.formState.isSubmitting
                    ? 'bg-[#8A8FA0]/30 text-[#8A8FA0] cursor-not-allowed'
                    : 'bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF]'
                }`}
              >
                {form.formState.isSubmitting ? 'Placing Order…' : 'Place Order'}
              </button>
              <p className="text-[#8A8FA0] text-[0.6rem] tracking-[0.15em] uppercase text-center mt-3">
                Secure payment • Free delivery • 14-day return
              </p>
            </form>

            {form.formState.errors.root && (
              <p className="text-xs text-[#E8789A]" role="alert">{form.formState.errors.root.message}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
