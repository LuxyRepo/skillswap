import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import { WELCOME_GETTONI } from '../constants/categories';

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName });

  // Crea il documento utente in Firestore con il bonus benvenuto
  await setDoc(doc(db, 'users', credential.user.uid), {
    uid: credential.user.uid,
    email,
    displayName,
    photoURL: null,
    bio: '',
    age: null,
    city: '',
    gettoni: WELCOME_GETTONI,
    skills: [],
    learning: [],
    rating: 0,
    reviewCount: 0,
    isOnline: true,
    latitude: null,
    longitude: null,
    createdAt: Date.now(),
  });

  // Registra la transazione del bonus benvenuto
  await setDoc(doc(db, 'transactions', `${credential.user.uid}_welcome`), {
    userId: credential.user.uid,
    amount: WELCOME_GETTONI,
    description: `Bonus di Benvenuto +${WELCOME_GETTONI} Gettoni Tempo`,
    swapId: null,
    otherUserId: null,
    otherUserName: null,
    createdAt: Date.now(),
  });

  return credential.user;
}

export async function loginWithEmail(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function logout() {
  await signOut(auth);
}
