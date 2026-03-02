import {
  doc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './firebase';
import { User, Review } from '../types';

export async function getUser(uid: string): Promise<User | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as User) : null;
}

export async function updateUser(uid: string, data: Partial<User>) {
  await updateDoc(doc(db, 'users', uid), data);
}

export async function uploadProfilePhoto(uid: string, uri: string): Promise<string> {
  const response = await fetch(uri);
  const blob = await response.blob();
  const storageRef = ref(storage, `avatars/${uid}`);
  await uploadBytes(storageRef, blob);
  const url = await getDownloadURL(storageRef);
  await updateDoc(doc(db, 'users', uid), { photoURL: url });
  return url;
}

export async function searchUsers(
  searchText: string,
  currentUserId: string
): Promise<User[]> {
  // Cerca utenti che offrono la competenza cercata
  const q = query(
    collection(db, 'users'),
    where('skills', 'array-contains', searchText.toLowerCase()),
    limit(30)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => d.data() as User)
    .filter((u) => u.uid !== currentUserId);
}

export async function getFeedUsers(
  currentUserId: string,
  learningTags: string[]
): Promise<User[]> {
  if (learningTags.length === 0) {
    // Se non ha tag "cosa cerco", mostra utenti recenti
    const q = query(
      collection(db, 'users'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as User)
      .filter((u) => u.uid !== currentUserId);
  }

  // Cerca utenti che offrono qualcosa che l'utente vuole imparare
  const tag = learningTags[0];
  const q = query(
    collection(db, 'users'),
    where('skills', 'array-contains', tag),
    limit(20)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => d.data() as User)
    .filter((u) => u.uid !== currentUserId);
}

export async function getUserReviews(userId: string): Promise<Review[]> {
  const q = query(
    collection(db, 'reviews'),
    where('toUserId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Review);
}
