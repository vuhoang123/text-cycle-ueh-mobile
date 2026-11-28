import type { ComponentProps } from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../../lib/session';
import { AccountMenu } from '../../components/controls';
import { AppHeader, colors } from '../../components/ui';

export default function TabLayout() {
  const { user } = useSession(); const admin = user?.role === 'admin';
  const options = (title: string, icon: keyof typeof Ionicons.glyphMap, show: boolean): ComponentProps<typeof Tabs.Screen>['options'] => ({ title, href: show ? undefined : null, tabBarIcon: ({ focused, size }) => <Ionicons accessible={false} aria-hidden name={icon} size={size} color={focused ? colors.teal : colors.muted} /> });
  return <Tabs screenOptions={{ tabBarActiveTintColor: colors.teal, tabBarInactiveTintColor: colors.muted, tabBarStyle: { minHeight: 66, paddingTop: 8, borderTopColor: colors.line }, tabBarLabelStyle: { fontSize: 11, paddingBottom: 6 }, header: ({ options }) => <AppHeader title={options.title || 'Smart Text-Cycle'} left={admin ? <AccountMenu menu /> : undefined} right={<AccountMenu />} /> }}>
    <Tabs.Screen name="index" options={{ ...options('Khám phá sách', 'book-outline', !admin), headerShown: false }} />
    <Tabs.Screen name="scan" options={{ ...options(admin ? 'Tra mã sách' : 'Quét QR để nhận', 'scan-outline', !admin), tabBarLabel: 'Quét QR' }} />
    <Tabs.Protected guard={!admin}>
    <Tabs.Screen name="profile" options={options('Cá nhân', 'person-outline', !admin)} />
    </Tabs.Protected>
    <Tabs.Protected guard={admin}>
    <Tabs.Screen name="review" options={options('Duyệt sách', 'library-outline', admin)} />
    <Tabs.Screen name="reservations" options={options('Lịch nhận', 'calendar-outline', admin)} />
    <Tabs.Screen name="students" options={options('Sinh viên', 'people-outline', admin)} />
    <Tabs.Screen name="hubs" options={options('Hub', 'location-outline', admin)} />
    </Tabs.Protected>
  </Tabs>;
}
