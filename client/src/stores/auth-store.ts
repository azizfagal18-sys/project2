import { create } from 'zustand';
import { getCurrentUser, onAuthStateChange, signOut as authSignOut } from '@/lib/auth';
import type { AuthUser } from '@/lib/auth';

interface AuthStore {
  user: AuthUser | null;
  loading: boolean;
  setUser: (user: AuthUser | null) => void;
  setLoading: (loading: boolean) => void;
  signOut: () => Promise<void>;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  loading: true,
  
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
  
  signOut: async () => {
    await authSignOut();
    set({ user: null });
  },
  
  isAdmin: () => {
    const { user } = get();
    return user?.is_admin === true;
  },
}));

// Initialize auth state
getCurrentUser().then((user) => {
  useAuthStore.getState().setUser(user);
  useAuthStore.getState().setLoading(false);
});

// Listen for auth changes
onAuthStateChange((user) => {
  useAuthStore.getState().setUser(user);
  useAuthStore.getState().setLoading(false);
});
