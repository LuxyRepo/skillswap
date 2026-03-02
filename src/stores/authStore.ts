import { create } from 'zustand';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '../services/firebase';
import { getUser } from '../services/users';
import { User } from '../types';

type AuthState = {
  firebaseUser: FirebaseUser | null;
  profile: User | null;
  loading: boolean;
  initialized: boolean;
  setProfile: (profile: User | null) => void;
  refreshProfile: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  firebaseUser: null,
  profile: null,
  loading: true,
  initialized: false,

  setProfile: (profile) => set({ profile }),

  refreshProfile: async () => {
    const { firebaseUser } = get();
    if (!firebaseUser) return;
    const profile = await getUser(firebaseUser.uid);
    set({ profile });
  },
}));

// Inizializza listener Firebase Auth
onAuthStateChanged(auth, async (user) => {
  if (user) {
    const profile = await getUser(user.uid);
    useAuthStore.setState({
      firebaseUser: user,
      profile,
      loading: false,
      initialized: true,
    });
  } else {
    useAuthStore.setState({
      firebaseUser: null,
      profile: null,
      loading: false,
      initialized: true,
    });
  }
});
