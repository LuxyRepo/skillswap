import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  doc,
  runTransaction,
  addDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { Transaction } from '../types';

export async function getTransactions(userId: string): Promise<Transaction[]> {
  const q = query(
    collection(db, 'transactions'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Transaction));
}

export async function transferGettoni(
  fromUserId: string,
  toUserId: string,
  fromUserName: string,
  toUserName: string,
  gettoni: number,
  skill: string,
  swapId: string
): Promise<void> {
  await runTransaction(db, async (txn) => {
    const fromRef = doc(db, 'users', fromUserId);
    const toRef = doc(db, 'users', toUserId);

    const fromSnap = await txn.get(fromRef);
    const toSnap = await txn.get(toRef);

    if (!fromSnap.exists() || !toSnap.exists()) {
      throw new Error('Utente non trovato');
    }

    const fromGettoni: number = fromSnap.data().gettoni;
    if (fromGettoni < gettoni) {
      throw new Error('Gettoni insufficienti');
    }

    txn.update(fromRef, { gettoni: fromGettoni - gettoni });
    txn.update(toRef, { gettoni: toSnap.data().gettoni + gettoni });
  });

  // Registra le due transazioni
  const now = Date.now();
  await addDoc(collection(db, 'transactions'), {
    userId: fromUserId,
    amount: -gettoni,
    description: `Pagamento lezione: ${skill}`,
    swapId,
    otherUserId: toUserId,
    otherUserName: toUserName,
    createdAt: now,
  });
  await addDoc(collection(db, 'transactions'), {
    userId: toUserId,
    amount: +gettoni,
    description: `Pagamento ricevuto: ${skill}`,
    swapId,
    otherUserId: fromUserId,
    otherUserName: fromUserName,
    createdAt: now,
  });
}
