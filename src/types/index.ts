export type User = {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  bio: string;
  age: number | null;
  city: string;
  gettoni: number;
  skills: string[];      // cosa offro
  learning: string[];    // cosa cerco
  rating: number;
  reviewCount: number;
  isOnline: boolean;
  latitude: number | null;
  longitude: number | null;
  createdAt: number;
};

export type Swap = {
  id: string;
  fromUserId: string;
  toUserId: string;
  fromUserName: string;
  toUserName: string;
  skill: string;
  gettoni: number;
  status: 'pending' | 'accepted' | 'completed' | 'cancelled';
  createdAt: number;
  completedAt: number | null;
};

export type Message = {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  text: string;
  imageURL: string | null;
  swapProposal: SwapProposal | null;
  createdAt: number;
};

export type SwapProposal = {
  swapId: string;
  skill: string;
  gettoni: number;
  status: 'pending' | 'accepted' | 'completed' | 'cancelled';
};

export type Chat = {
  id: string;
  participants: string[];
  participantNames: Record<string, string>;
  participantPhotos: Record<string, string | null>;
  lastMessage: string;
  lastMessageAt: number;
  unreadCount: Record<string, number>;
};

export type Review = {
  id: string;
  fromUserId: string;
  toUserId: string;
  fromUserName: string;
  fromUserPhoto: string | null;
  swapId: string;
  rating: number;
  comment: string;
  createdAt: number;
};

export type Transaction = {
  id: string;
  userId: string;
  amount: number;        // positivo = ricevuto, negativo = speso
  description: string;
  swapId: string | null;
  otherUserId: string | null;
  otherUserName: string | null;
  createdAt: number;
};

export type Category = {
  id: string;
  label: string;
  icon: string;
};
