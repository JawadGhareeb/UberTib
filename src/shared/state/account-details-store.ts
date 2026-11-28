import { create } from 'zustand';
import { registerSessionStore } from '@/shared/state/session-stores';

interface AccountDetails {
  name: string;
  phone: string;
  city: string;
  setName: (name: string) => void;
  setVerifiedPhone: (phone: string) => void;
}

/** Session-scoped account edits; never pre-verify a phone without local OTP. */
export const useAccountDetails = create<AccountDetails>()((set) => ({
  name: 'أحمد خالد',
  phone: '+963 944 123 456',
  city: 'حلب',
  setName: (name) => set({ name }),
  setVerifiedPhone: (phone) => set({ phone }),
}));

registerSessionStore(useAccountDetails);
