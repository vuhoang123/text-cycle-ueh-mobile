import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '../lib/session';
import { AppHeader, Loading, Notice, Screen, colors } from '../components/ui';

function Routes() {
  const session = useSession();
  if (!session.ready) { return <Screen><Loading /></Screen>; }
  if (session.error) { return <Screen><Notice text={session.error} retry={() => void session.restore()} /></Screen>; }
  return <><StatusBar style={session.user ? 'dark' : 'light'} /><Stack screenOptions={{ header: ({ options }) => <AppHeader title={options.title || 'Smart Text-Cycle'} back />, contentStyle: { backgroundColor: colors.bg } }}>
    <Stack.Protected guard={!session.user}><Stack.Screen name="login" options={{ headerShown: false }} /></Stack.Protected>
    <Stack.Protected guard={!!session.user}>
    <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    <Stack.Screen name="book/[id]" options={{ title: 'Chi tiết sách' }} />
    <Stack.Screen name="contribute" options={{ title: 'Đóng góp sách' }} />
    <Stack.Screen name="manage" options={{ title: 'Quản lý thông tin' }} />
    </Stack.Protected>
  </Stack></>;
}
export default function Layout() { return <SafeAreaProvider><SessionProvider><Routes /></SessionProvider></SafeAreaProvider>; }
