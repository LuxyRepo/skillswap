import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  orderBy,
  limit,
  serverTimestamp,
  getDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { Chat, Message, Swap } from '../types';
import { transferGettoni } from './wallet';

function getChatId(uid1: string, uid2: string): string {
  return [uid1, uid2].sort().join('_');
}

export async function getOrCreateChat(
  currentUser: { uid: string; displayName: string; photoURL: string | null },
  otherUser: { uid: string; displayName: string; photoURL: string | null }
): Promise<string> {
  const chatId = getChatId(currentUser.uid, otherUser.uid);
  const chatRef = doc(db, 'chats', chatId);
  const snap = await getDoc(chatRef);

  if (!snap.exists()) {
    await setDoc(chatRef, {
      id: chatId,
      participants: [currentUser.uid, otherUser.uid],
      participantNames: {
        [currentUser.uid]: currentUser.displayName,
        [otherUser.uid]: otherUser.displayName,
      },
      participantPhotos: {
        [currentUser.uid]: currentUser.photoURL,
        [otherUser.uid]: otherUser.photoURL,
      },
      lastMessage: '',
      lastMessageAt: Date.now(),
      unreadCount: {
        [currentUser.uid]: 0,
        [otherUser.uid]: 0,
      },
    });
  }
  return chatId;
}

export function subscribeToMessages(
  chatId: string,
  callback: (messages: Message[]) => void
) {
  const q = query(
    collection(db, 'chats', chatId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(100)
  );
  return onSnapshot(q, (snap) => {
    const msgs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Message));
    callback(msgs);
  });
}

export function subscribeToChats(
  userId: string,
  callback: (chats: Chat[]) => void
) {
  const q = query(
    collection(db, 'chats'),
    where('participants', 'array-contains', userId),
    orderBy('lastMessageAt', 'desc')
  );
  return onSnapshot(q, (snap) => {
    const chats = snap.docs.map((d) => d.data() as Chat);
    callback(chats);
  });
}

export async function sendMessage(
  chatId: string,
  senderId: string,
  senderName: string,
  text: string
): Promise<void> {
  const msg: Omit<Message, 'id'> = {
    chatId,
    senderId,
    senderName,
    text,
    imageURL: null,
    swapProposal: null,
    createdAt: Date.now(),
  };
  await addDoc(collection(db, 'chats', chatId, 'messages'), msg);
  await updateDoc(doc(db, 'chats', chatId), {
    lastMessage: text,
    lastMessageAt: msg.createdAt,
  });
}

export async function proposeSwap(
  chatId: string,
  fromUser: { uid: string; displayName: string },
  toUser: { uid: string; displayName: string },
  skill: string,
  gettoni: number
): Promise<void> {
  const swapRef = await addDoc(collection(db, 'swaps'), {
    fromUserId: fromUser.uid,
    toUserId: toUser.uid,
    fromUserName: fromUser.displayName,
    toUserName: toUser.displayName,
    skill,
    gettoni,
    status: 'pending',
    createdAt: Date.now(),
    completedAt: null,
  });

  const msgText = `📋 Proposta Swap: ${gettoni} Gettone${gettoni > 1 ? 'i' : ''} per "${skill}"`;
  const msg: Omit<Message, 'id'> = {
    chatId,
    senderId: fromUser.uid,
    senderName: fromUser.displayName,
    text: msgText,
    imageURL: null,
    swapProposal: {
      swapId: swapRef.id,
      skill,
      gettoni,
      status: 'pending',
    },
    createdAt: Date.now(),
  };
  await addDoc(collection(db, 'chats', chatId, 'messages'), msg);
  await updateDoc(doc(db, 'chats', chatId), {
    lastMessage: msgText,
    lastMessageAt: msg.createdAt,
  });
}

export async function acceptSwap(swapId: string, messageId: string, chatId: string): Promise<void> {
  await updateDoc(doc(db, 'swaps', swapId), { status: 'accepted' });
  await updateDoc(doc(db, 'chats', chatId, 'messages', messageId), {
    'swapProposal.status': 'accepted',
  });
}

export async function completeSwap(
  swapId: string,
  messageId: string,
  chatId: string
): Promise<void> {
  const swapSnap = await getDoc(doc(db, 'swaps', swapId));
  if (!swapSnap.exists()) throw new Error('Swap non trovato');

  const swap = swapSnap.data() as Swap;

  await transferGettoni(
    swap.fromUserId,
    swap.toUserId,
    swap.fromUserName,
    swap.toUserName,
    swap.gettoni,
    swap.skill,
    swapId
  );

  await updateDoc(doc(db, 'swaps', swapId), {
    status: 'completed',
    completedAt: Date.now(),
  });
  await updateDoc(doc(db, 'chats', chatId, 'messages', messageId), {
    'swapProposal.status': 'completed',
  });
}
