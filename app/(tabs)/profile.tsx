import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Button } from '../../src/components/ui/Button';
import { GettoniChip } from '../../src/components/ui/GettoniChip';
import { uploadProfilePhoto, updateUser } from '../../src/services/users';
import { logout } from '../../src/services/auth';
import { useAuthStore } from '../../src/stores/authStore';
import { SKILL_CATEGORIES } from '../../src/constants/categories';
import { COLORS, FONT_SIZES, SPACING, RADIUS } from '../../src/constants/theme';

export default function ProfileScreen() {
  const { firebaseUser, profile, refreshProfile } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [city, setCity] = useState(profile?.city ?? '');
  const [skills, setSkills] = useState<string[]>(profile?.skills ?? []);
  const [learning, setLearning] = useState<string[]>(profile?.learning ?? []);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  async function handlePickPhoto() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permesso negato', 'Devi consentire l\'accesso alle foto');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setUploadingPhoto(true);
      try {
        await uploadProfilePhoto(firebaseUser!.uid, result.assets[0].uri);
        await refreshProfile();
      } catch {
        Alert.alert('Errore', 'Impossibile caricare la foto');
      } finally {
        setUploadingPhoto(false);
      }
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      await updateUser(firebaseUser!.uid, { bio, city, skills, learning });
      await refreshProfile();
      setEditing(false);
    } catch {
      Alert.alert('Errore', 'Impossibile salvare il profilo');
    } finally {
      setSaving(false);
    }
  }

  function toggleSkill(tag: string) {
    setSkills((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]);
  }

  function toggleLearning(tag: string) {
    setLearning((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]);
  }

  async function handleLogout() {
    Alert.alert('Esci', 'Sei sicuro di voler uscire?', [
      { text: 'Annulla', style: 'cancel' },
      { text: 'Esci', style: 'destructive', onPress: () => logout() },
    ]);
  }

  if (!profile) return null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Profilo</Text>
          {!editing ? (
            <TouchableOpacity onPress={() => setEditing(true)}>
              <Ionicons name="pencil-outline" size={22} color={COLORS.primary} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => setEditing(false)}>
              <Ionicons name="close" size={22} color={COLORS.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Avatar e info base */}
        <View style={styles.avatarSection}>
          <TouchableOpacity onPress={handlePickPhoto} disabled={uploadingPhoto}>
            <View style={styles.avatarWrap}>
              {profile.photoURL ? (
                <Image source={{ uri: profile.photoURL }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Text style={styles.avatarLetter}>
                    {profile.displayName?.[0]?.toUpperCase()}
                  </Text>
                </View>
              )}
              <View style={styles.cameraBtn}>
                <Ionicons
                  name={uploadingPhoto ? 'hourglass' : 'camera'}
                  size={14}
                  color="#fff"
                />
              </View>
            </View>
          </TouchableOpacity>

          <Text style={styles.name}>{profile.displayName}</Text>

          {profile.reviewCount > 0 && (
            <View style={styles.ratingRow}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Ionicons
                  key={i}
                  name={i < Math.round(profile.rating) ? 'star' : 'star-outline'}
                  size={16}
                  color={COLORS.gettoni}
                />
              ))}
              <Text style={styles.ratingText}>
                {profile.rating.toFixed(1)} ({profile.reviewCount} recensioni)
              </Text>
            </View>
          )}

          <GettoniChip amount={profile.gettoni} size="lg" />
        </View>

        {/* Bio */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Biografia</Text>
          {editing ? (
            <TextInput
              style={styles.bioInput}
              value={bio}
              onChangeText={setBio}
              placeholder="Racconta qualcosa di te..."
              placeholderTextColor={COLORS.textSecondary}
              multiline
              maxLength={200}
            />
          ) : (
            <Text style={styles.bioText}>
              {profile.bio || 'Nessuna biografia. Modificala per presentarti!'}
            </Text>
          )}
        </View>

        {/* Città */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Posizione</Text>
          {editing ? (
            <TextInput
              style={styles.cityInput}
              value={city}
              onChangeText={setCity}
              placeholder="Città o CAP"
              placeholderTextColor={COLORS.textSecondary}
            />
          ) : (
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={16} color={COLORS.textSecondary} />
              <Text style={styles.locationText}>{profile.city || 'Non specificata'}</Text>
            </View>
          )}
        </View>

        {/* Competenze */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cosa Offro</Text>
          <View style={styles.tagsWrap}>
            {(editing ? SKILL_CATEGORIES : SKILL_CATEGORIES.filter((c) => profile.skills.includes(c.id))).map((cat) => {
              const selected = skills.includes(cat.id);
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.tag, selected && styles.tagSelected]}
                  onPress={editing ? () => toggleSkill(cat.id) : undefined}
                  disabled={!editing}
                >
                  <Text style={[styles.tagText, selected && styles.tagTextSelected]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
            {!editing && profile.skills.length === 0 && (
              <Text style={styles.emptyTags}>Nessuna competenza aggiunta</Text>
            )}
          </View>
        </View>

        {/* Cosa Cerco */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cosa Cerco</Text>
          <View style={styles.tagsWrap}>
            {(editing ? SKILL_CATEGORIES : SKILL_CATEGORIES.filter((c) => profile.learning.includes(c.id))).map((cat) => {
              const selected = learning.includes(cat.id);
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.tag, styles.tagLearning, selected && styles.tagLearningSelected]}
                  onPress={editing ? () => toggleLearning(cat.id) : undefined}
                  disabled={!editing}
                >
                  <Text style={[styles.tagText, styles.tagLearningText, selected && styles.tagLearningTextSelected]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
            {!editing && profile.learning.length === 0 && (
              <Text style={styles.emptyTags}>Nessuna competenza cercata</Text>
            )}
          </View>
        </View>

        {/* Bottone salva */}
        {editing && (
          <Button
            label="Salva Modifiche"
            onPress={handleSave}
            loading={saving}
            style={styles.saveBtn}
          />
        )}

        {/* Logout */}
        {!editing && (
          <Button
            label="Esci dall'account"
            variant="outline"
            onPress={handleLogout}
            style={styles.logoutBtn}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  title: { fontSize: FONT_SIZES.xxl, fontWeight: '800', color: COLORS.text },
  avatarSection: { alignItems: 'center', marginBottom: SPACING.xl },
  avatarWrap: { position: 'relative', marginBottom: SPACING.md },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  avatarFallback: {
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: { fontSize: 40, fontWeight: '800', color: COLORS.primary },
  cameraBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  name: { fontSize: FONT_SIZES.xxl, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.sm },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: SPACING.md },
  ratingText: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, marginLeft: 4 },
  section: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.sm,
  },
  bioText: { fontSize: FONT_SIZES.md, color: COLORS.text, lineHeight: 22 },
  bioInput: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationText: { fontSize: FONT_SIZES.md, color: COLORS.text },
  cityInput: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  tagSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tagText: { fontSize: FONT_SIZES.xs, color: COLORS.primary, fontWeight: '600' },
  tagTextSelected: { color: '#fff' },
  tagLearning: { backgroundColor: '#FFE8EC' },
  tagLearningSelected: { backgroundColor: COLORS.secondary },
  tagLearningText: { color: COLORS.secondary },
  tagLearningTextSelected: { color: '#fff' },
  emptyTags: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, fontStyle: 'italic' },
  saveBtn: { marginBottom: SPACING.md },
  logoutBtn: { marginTop: SPACING.sm },
});
