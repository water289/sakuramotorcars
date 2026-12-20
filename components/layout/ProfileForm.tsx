'use client';

import { useActionState } from 'react';
import { updateProfileAction } from '@/lib/actions/users';

interface ProfileFormProps {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
}

export function ProfileForm({ firstName, lastName, email, phone, country }: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState(
    async (prevState: { error: string | null } | null, formData: FormData) => {
      const result = await updateProfileAction(formData);
      if (result.error) {
        return { error: result.error };
      }
      return { error: null };
    },
    { error: null },
  );

  return (
    <form action={formAction} className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {state?.error && (
        <div className="md:col-span-2 bg-[#1C1E26] border border-[#E8789A]/30 p-4 rounded-[1px]">
          <p className="text-[#E8789A] text-sm">{state.error}</p>
        </div>
      )}
      <div className="space-y-3">
        <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase mb-2">First Name</label>
        <input
          name="firstName"
          defaultValue={firstName}
          className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
          required
        />
      </div>
      <div className="space-y-3">
        <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase mb-2">Last Name</label>
        <input
          name="lastName"
          defaultValue={lastName}
          className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
          required
        />
      </div>
      <div className="space-y-3 md:col-span-2">
        <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase mb-2">Email</label>
        <input
          name="email"
          type="email"
          defaultValue={email}
          className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
          required
          disabled
        />
        <p className="text-[#8A8FA0] text-xs mt-1">Email cannot be changed.</p>
      </div>
      <div className="space-y-3">
        <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase mb-2">Phone</label>
        <input
          name="phone"
          defaultValue={phone}
          className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
        />
      </div>
      <div className="space-y-3">
        <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase mb-2">Country</label>
        <input
          name="country"
          defaultValue={country}
          className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
          required
        />
      </div>
      <div className="md:col-span-2 flex justify-end pt-4">
        <button
          type="submit"
          disabled={isPending}
          className={`px-8 py-3 text-xs tracking-[0.2em] uppercase ${isPending ? 'opacity-50 cursor-not-allowed' : 'bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF] transition-colors duration-300'}`}
        >
          {isPending ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
