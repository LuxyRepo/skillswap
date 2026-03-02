import { Redirect } from 'expo-router';
import { useAuthStore } from '../src/stores/authStore';

export default function Index() {
  const { firebaseUser, initialized } = useAuthStore();
  if (!initialized) return null;
  return <Redirect href={firebaseUser ? '/(tabs)/explore' : '/(auth)/login'} />;
}
