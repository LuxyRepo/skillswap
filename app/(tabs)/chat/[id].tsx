import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SwapProposalBubble } from '../../../src/components/SwapProposalBubble';
import {
  subscribeToMessages,
  sendMessage,
  proposeSwap,
  acceptSwap,
  completeSwap,
} from '../../../src/services/chat';
import { getUser } from '../../../src/services/users';
import { useAuthStore } from '../../../src/stores/authStore';
import { Message, User } from '../../../src/types';
import { COLORS, FONT_SIZES, SPACING, RADIUS } from '../../../src/constants/theme';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { firebaseUser, profile } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [otherUser, setOtherUser] = useState<User | null>(null);
  const [swapModal, setSwapModal] = useState(false);
  const [swapSkill, setSwapSkill] = useState('');
  const [swapGettoni, setSwapGettoni] = useState('1');
  const flatRef = useRef<FlatList>(null);

  // Estrai l'ID dell'altro utente dal chatId (formato: uid1_uid2)
  const otherId = id?.split('_').find((uid) => uid !== firebaseUser?.uid) ?? '';

  useEffect(() => {
    if (otherId) getUser(otherId).then(setOtherUser);
  }, [otherId]);

  useEffect(() => {
    if (!id) return;
    const unsub = subscribeToMessages(id, setMessages);
    return unsub;
  }, [id]);

  async function handleSend() {
    const trimmed = text.trim();
    if (!trimmed || !firebaseUser || !profile) return;
    setText('');
    await sendMessage(id!, firebaseUser.uid, profile.displayName, trimmed);
  }

  async function handleProposeSwap() {
    if (!swapSkill.trim()) {
      Alert.alert('Errore', 'Inserisci la competenza offerta');
      return;
    }
    const gettoni = parseInt(swapGettoni, 10);
    if (isNaN(gettoni) || gettoni < 1) {
      Alert.alert('Errore', 'Inserisci un numero valido di Gettoni');
      return;
    }
    setSwapModal(false);
    await proposeSwap(
      id!,
      { uid: firebaseUser!.uid, displayName: profile!.displayName },
      { uid: otherId, displayName: otherUser?.displayName ?? 'Utente' },
      swapSkill.trim(),
      gettoni
    );
    setSwapSkill('');
    setSwapGettoni('1');
  }

  const renderMessage = ({ item }: { item: Message }) => {
    const isMine = item.senderId === firebaseUser?.uid;

    if (item.swapProposal) {
      return (
        <View style={styles.swapWrapper}>
          <SwapProposalBubble
            proposal={item.swapProposal}
            isMine={isMine}
            onAccept={() => acceptSwap(item.swapProposal!.swapId, item.id, id!)}
            onComplete={() => {
              Alert.alert(
                'Conferma pagamento',
                `Stai per trasferire ${item.swapProposal!.gettoni} Gettone${item.swapProposal!.gettoni > 1 ? 'i' : ''} a ${otherUser?.displayName}. Confermi?`,
                [
                  { text: 'Annulla', style: 'cancel' },
                  {
                    text: 'Paga',
                    onPress: () => completeSwap(item.swapProposal!.swapId, item.id, id!),
                  },
                ]
              );
            }}
          />
        </View>
      );
    }

    return (
      <View style={[styles.msgRow, isMine && styles.msgRowMine]}>
        <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}>
          <Text style={[styles.msgText, isMine && styles.msgTextMine]}>{item.text}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        {otherUser?.photoURL ? (
          <Image source={{ uri: otherUser.photoURL }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}>
            <Text style={styles.avatarLetter}>
              {otherUser?.displayName?.[0]?.toUpperCase() ?? '?'}
            </Text>
          </View>
        )}
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{otherUser?.displayName ?? 'Chat'}</Text>
          {otherUser?.city && (
            <Text style={styles.headerSub}>{otherUser.city}</Text>
          )}
        </View>
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={(m) => m.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.msgList}
          onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
        />

        {/* Input bar */}
        <View style={styles.inputBar}>
          <TouchableOpacity
            style={styles.swapBtn}
            onPress={() => setSwapModal(true)}
          >
            <Ionicons name="swap-horizontal" size={22} color={COLORS.primary} />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Scrivi un messaggio..."
            placeholderTextColor={COLORS.textSecondary}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!text.trim()}
          >
            <Ionicons name="send" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Swap Proposal Modal */}
      <Modal visible={swapModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Proponi uno Swap</Text>
            <Text style={styles.modalSub}>
              Crea una proposta formale di scambio con {otherUser?.displayName}
            </Text>

            <Text style={styles.fieldLabel}>Competenza offerta</Text>
            <TextInput
              style={styles.modalInput}
              value={swapSkill}
              onChangeText={setSwapSkill}
              placeholder="es. Lezione di chitarra"
              placeholderTextColor={COLORS.textSecondary}
            />

            <Text style={styles.fieldLabel}>Gettoni Tempo</Text>
            <TextInput
              style={styles.modalInput}
              value={swapGettoni}
              onChangeText={setSwapGettoni}
              keyboardType="numeric"
              placeholder="1"
              placeholderTextColor={COLORS.textSecondary}
            />

            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnCancel]}
                onPress={() => setSwapModal(false)}
              >
                <Text style={styles.modalBtnCancelText}>Annulla</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnConfirm]}
                onPress={handleProposeSwap}
              >
                <Text style={styles.modalBtnConfirmText}>Invia Proposta</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: SPACING.sm,
  },
  backBtn: { padding: 4 },
  avatar: { width: 40, height: 40, borderRadius: 20 },
  avatarFallback: {
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: { fontSize: FONT_SIZES.lg, fontWeight: '700', color: COLORS.primary },
  headerInfo: { flex: 1 },
  headerName: { fontSize: FONT_SIZES.md, fontWeight: '700', color: COLORS.text },
  headerSub: { fontSize: FONT_SIZES.xs, color: COLORS.textSecondary },
  msgList: { padding: SPACING.md, paddingBottom: SPACING.sm },
  swapWrapper: { marginVertical: SPACING.sm, alignItems: 'center' },
  msgRow: { flexDirection: 'row', marginBottom: SPACING.sm },
  msgRowMine: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleOther: {
    backgroundColor: COLORS.card,
    borderBottomLeftRadius: 4,
  },
  bubbleMine: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  msgText: { fontSize: FONT_SIZES.md, color: COLORS.text, lineHeight: 20 },
  msgTextMine: { color: '#fff' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.sm,
  },
  swapBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    maxHeight: 120,
    minHeight: 44,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.4 },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  modalTitle: { fontSize: FONT_SIZES.xl, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  modalSub: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, marginBottom: SPACING.lg },
  fieldLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  modalInput: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    marginBottom: SPACING.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  modalBtns: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  modalBtn: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: RADIUS.full,
    alignItems: 'center',
  },
  modalBtnCancel: { backgroundColor: COLORS.background, borderWidth: 1.5, borderColor: COLORS.border },
  modalBtnConfirm: { backgroundColor: COLORS.primary },
  modalBtnCancelText: { color: COLORS.text, fontWeight: '600' },
  modalBtnConfirmText: { color: '#fff', fontWeight: '700' },
});
