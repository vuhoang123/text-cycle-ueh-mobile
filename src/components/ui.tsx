import { useId, useState, type ReactNode } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Book } from '../lib/types';
import { bookStatus, dateText } from '../lib/time';

export const colors = { teal: '#0F766E', dark: '#134E4A', bg: '#F4F7F6', ink: '#1F2937', muted: '#6B7280', line: '#E5E7EB', red: '#B42318' };
export const statusColors: Record<string, { color: string; backgroundColor: string }> = {
  PENDING: { color: '#92400E', backgroundColor: '#FEF3C7' },
  REJECTED: { color: '#B42318', backgroundColor: '#FEECE9' },
  APPROVED_AWAITING_QR: { color: '#4338CA', backgroundColor: '#E0E7FF' },
  ACTIVE: { color: '#166534', backgroundColor: '#DCFCE7' },
  ARCHIVED: { color: '#4B5563', backgroundColor: '#E5E7EB' },
  COMPLETED: { color: '#166534', backgroundColor: '#DCFCE7' },
  CANCELLED: { color: '#B42318', backgroundColor: '#FEECE9' },
  EXPIRED: { color: '#92400E', backgroundColor: '#FEF3C7' },
  HOLDING: { color: '#1D4ED8', backgroundColor: '#DBEAFE' },
};
export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg }, content: { padding: 16, gap: 12, width: '100%', maxWidth: 640, alignSelf: 'center', paddingBottom: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { color: colors.ink, fontSize: 24, fontWeight: '700', lineHeight: 32 }, heading: { color: colors.ink, fontSize: 18, fontWeight: '700', lineHeight: 26 },
  text: { color: colors.ink, fontSize: 15, lineHeight: 23 }, muted: { color: colors.muted, fontSize: 14, lineHeight: 22 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: colors.line, gap: 10 },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#C8D2D1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: colors.ink, backgroundColor: '#FFFFFF' },
  button: { minHeight: 48, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, backgroundColor: colors.teal, borderWidth: 1, borderColor: colors.teal },
  buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', lineHeight: 22, flexShrink: 1, textAlign: 'center' },
  chip: { minHeight: 44, borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1, borderColor: '#CCD7D5', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  badge: { fontSize: 12, color: colors.teal, fontWeight: '600', backgroundColor: '#E5F3EF', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start', overflow: 'hidden' },
  banner: { padding: 14, borderRadius: 12, backgroundColor: '#FEECE9', gap: 10 },
});
export function Screen({ children, footer, safeFooter = true }: { children: ReactNode; footer?: ReactNode; safeFooter?: boolean }) { return <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}><ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">{children}</ScrollView>{footer && <SafeAreaView edges={safeFooter ? ['bottom'] : []} style={{ backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: colors.line }}><View style={{ padding: 12, gap: 10, width: '100%', maxWidth: 640, alignSelf: 'center' }}>{footer}</View></SafeAreaView>}</KeyboardAvoidingView>; }
export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) { return <View style={[s.card, style]}>{children}</View>; }
export function Button({ title, onPress, secondary, danger, disabled, icon, endIcon, style }: { title: string; onPress: () => void; secondary?: boolean; danger?: boolean; disabled?: boolean; icon?: keyof typeof Ionicons.glyphMap; endIcon?: keyof typeof Ionicons.glyphMap; style?: ViewStyle }) {
  const color = danger ? colors.red : colors.teal;
  return <Pressable accessibilityRole="button" aria-disabled={!!disabled} disabled={disabled} onPress={onPress} style={({ pressed }) => [s.button, { borderColor: color, backgroundColor: secondary ? '#FFFFFF' : color }, style, { opacity: disabled ? 0.45 : pressed ? 0.75 : 1 }]}>
    {!!icon && <Ionicons accessible={false} aria-hidden name={icon} size={19} color={secondary ? color : '#FFFFFF'} />}<Text style={[s.buttonText, secondary && { color }]}>{title}</Text>{!!endIcon && <Ionicons accessible={false} aria-hidden name={endIcon} size={21} color={secondary ? color : '#FFFFFF'} />}
  </Pressable>;
}
export function Field({ label, icon, trailing, style, ...props }: TextInputProps & { label: string; icon?: keyof typeof Ionicons.glyphMap; trailing?: ReactNode }) { return <View style={{ gap: 8 }}><Text style={s.text}>{label}</Text><View style={{ position: 'relative' }}><TextInput accessibilityLabel={label} placeholderTextColor="#6B7280" {...props} style={[s.input, props.multiline && { minHeight: 100, textAlignVertical: 'top' }, icon && { paddingLeft: 48 }, !!trailing && { paddingRight: 52 }, style]} />{!!icon && <View pointerEvents="none" style={{ position: 'absolute', left: 16, top: 0, bottom: 0, justifyContent: 'center' }}><Ionicons accessible={false} aria-hidden name={icon} size={22} color={colors.dark} /></View>}{trailing}</View></View>; }
export function Choices({ values, value, onChange, label = 'Bộ lọc' }: { values: [string, string][]; value: string; onChange: (value: string) => void; label?: string }) {
  const name = useId();
  if (Platform.OS === 'web') {
    return <div role="radiogroup" aria-label={label} style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBlock: 4, flexShrink: 0 }}>{values.map(([id, text]) => <label key={id} style={{ position: 'relative', flexShrink: 0, minHeight: 44, boxSizing: 'border-box', display: 'flex', alignItems: 'center', border: `1px solid ${id === value ? colors.teal : '#CCD7D5'}`, borderRadius: 24, padding: '10px 16px', background: id === value ? colors.teal : '#FFFFFF', color: id === value ? '#FFFFFF' : colors.ink, fontFamily: 'system-ui, sans-serif', fontSize: 15, fontWeight: id === value ? 600 : 400, cursor: 'pointer' }}><input type="radio" name={name} checked={id === value} onChange={() => onChange(id)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', margin: 0, appearance: 'none', borderRadius: 24, cursor: 'pointer', outlineOffset: 2 }} />{text}</label>)}</div>;
  }
  return <ScrollView accessibilityRole="radiogroup" accessibilityLabel={label} horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ gap: 8, paddingVertical: 2, alignItems: 'center' }}>{values.map(([id, text]) => <Pressable accessibilityRole="radio" aria-checked={id === value} key={id} onPress={() => onChange(id)} style={[s.chip, id === value && { backgroundColor: colors.teal, borderColor: colors.teal }]}><Text style={[s.text, id === value && { color: '#FFFFFF', fontWeight: '600' }]}>{text}</Text></Pressable>)}</ScrollView>;
}
export function Notice({ text, retry }: { text: string; retry?: () => void }) { return <View accessibilityRole="alert" aria-live="polite" accessibilityLiveRegion="polite" style={s.banner}><Text style={[s.text, { color: colors.red }]}>{text}</Text>{!!retry && <Button title="Thử lại" onPress={retry} secondary />}</View>; }
export function Loading() { return <ActivityIndicator style={{ padding: 24 }} size="large" color={colors.teal} accessibilityLabel="Đang tải" />; }
export function Empty({ text = 'Chưa có dữ liệu phù hợp.' }: { text?: string }) { return <Card><Ionicons accessible={false} aria-hidden name="file-tray-outline" size={30} color={colors.muted} /><Text style={s.muted}>{text}</Text></Card>; }
export function Action({ title, run, onDone, secondary, danger, disabled, confirm, endIcon, buttonStyle }: { title: string; run: () => Promise<unknown>; onDone?: () => void; secondary?: boolean; danger?: boolean; disabled?: boolean; confirm?: string; endIcon?: keyof typeof Ionicons.glyphMap; buttonStyle?: ViewStyle }) {
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [open, setOpen] = useState(false);
  async function execute() {
    setBusy(true); setError('');
    try { await run(); setOpen(false); onDone?.(); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  return <View style={{ gap: 10 }}>
    <Button title={busy ? 'Đang xử lý…' : title} disabled={busy || disabled} secondary={secondary} danger={danger} endIcon={endIcon} style={buttonStyle} onPress={() => { if (confirm) { setError(''); setOpen(true); } else { void execute(); } }} />
    {!!error && !open && <Notice text={error} />}
    <Sheet visible={open} title={title} onClose={() => { if (!busy) { setOpen(false); } }}>
      <Text style={s.text}>{confirm}</Text>{!!error && <Notice text={error} />}
      <View style={s.row}><View style={{ flex: 1 }}><Button title="Hủy" secondary disabled={busy} onPress={() => setOpen(false)} /></View><View style={{ flex: 1 }}><Button title={busy ? 'Đang xử lý…' : 'Xác nhận'} danger={danger} disabled={busy} onPress={() => void execute()} /></View></View>
    </Sheet>
  </View>;
}
export function Sheet({ visible, title, children, onClose, bottom = false }: { visible: boolean; title: string; children: ReactNode; onClose: () => void; bottom?: boolean }) {
  return <Modal accessibilityLabel={title} visible={visible} transparent animationType="fade" onRequestClose={onClose}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: bottom ? 'flex-end' : 'center', padding: bottom ? 0 : 24 }}>
    <Pressable accessible={false} aria-hidden focusable={false} importantForAccessibility="no" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: '#11182780' }]} />
    <SafeAreaView edges={bottom ? ['bottom'] : []} accessibilityViewIsModal style={{ backgroundColor: '#FFFFFF', borderRadius: bottom ? 20 : 16, padding: 16, maxHeight: '92%', flexShrink: 1, overflow: 'hidden', width: '100%', maxWidth: 560, alignSelf: 'center' }}>
      <View style={[s.between, { marginBottom: 14, flexShrink: 0, zIndex: 1, backgroundColor: '#FFFFFF' }]}><Text accessibilityRole="header" style={[s.heading, { flex: 1 }]}>{title}</Text><Pressable accessibilityRole="button" accessibilityLabel="Đóng" onPress={onClose} style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 22, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}><Ionicons accessible={false} aria-hidden name="close" color={colors.ink} size={22} /></Pressable></View>
      <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 14 }}>{children}</ScrollView>
    </SafeAreaView>
  </KeyboardAvoidingView></Modal>;
}
export function AuthNeeded({ admin = false }: { admin?: boolean }) { return <Screen><Card><Ionicons accessible={false} aria-hidden name="person-circle-outline" color={colors.teal} size={52} /><Text style={s.heading}>{admin ? 'Khu vực quản trị' : 'Đăng nhập để tiếp tục'}</Text><Text style={s.muted}>{admin ? 'Tài khoản cần có quyền admin.' : 'Dùng email sinh viên để đóng góp, đặt và nhận sách.'}</Text><Button title="Đăng nhập" onPress={() => router.push('/login')} /></Card></Screen>; }
export function BookCard({ book, children, context = 'catalog' }: { book: Book; children?: ReactNode; context?: 'catalog' | 'holding' | 'contribution' }) {
  const caption = context === 'holding' ? (book.received_at ? 'Nhận ' + dateText(book.received_at) : 'Đang giữ') : context === 'contribution' ? 'Gửi ' + dateText(book.created_at) : (book.author || 'Chưa rõ') + (book.year ? ' · ' + book.year : '');
  const lendingReady = book.is_lendable && !!book.location.opens_at && !!book.location.closes_at;
  const status = context === 'holding' ? lendingReady ? 'Đang cho mượn tiếp' + (book.location.campus ? ' · ' + book.location.campus : '') : book.is_lendable ? 'Cần cập nhật giờ bàn giao' : 'Đang giữ' : context === 'contribution' && book.status === 'ACTIVE' ? 'Đã tiếp nhận' : book.status === 'ACTIVE' ? book.condition : bookStatus[book.status];
  return <Card style={context === 'catalog' && book.reserved_until && !book.reserved_by_me ? { backgroundColor: '#F3F4F6' } : undefined}><Pressable accessibilityRole="button" accessibilityLabel={`Xem sách ${book.title}`} onPress={() => router.push(`/book/${book.id}`)} style={[s.row, { alignItems: 'flex-start', gap: 10 }]}>
    {book.images.cover ? <Image source={{ uri: book.images.cover }} style={{ width: 64, height: 92, borderRadius: 6, backgroundColor: '#E8EEEC' }} accessibilityLabel={`Bìa ${book.title}`} /> : <View style={{ width: 64, height: 92, backgroundColor: '#E6F4F1', borderRadius: 6, alignItems: 'center', justifyContent: 'center' }}><Ionicons accessible={false} aria-hidden name="book-outline" size={28} color={colors.teal} /></View>}
    <View style={{ flex: 1, gap: 5 }}><Text style={[s.heading, { fontSize: 16, lineHeight: 21 }]} numberOfLines={2}>{book.title}</Text><Text style={s.muted} numberOfLines={2}>{caption}</Text><View style={[s.between, { gap: 4, flexWrap: 'wrap' }]}><Text style={[s.badge, statusColors[context === 'holding' ? lendingReady ? 'ACTIVE' : book.is_lendable ? 'PENDING' : 'HOLDING' : book.status]]}>{status}</Text>{context === 'catalog' && book.is_available && !book.reserved_until && !book.is_holder && <Text style={{ color: colors.teal, fontSize: 13, fontWeight: '600' }}>Mượn: 1 point</Text>}</View>
      {context === 'catalog' && (book.reserved_until ? <Text style={[s.badge, { color: '#9A6700', backgroundColor: '#FFF3CC', fontSize: 12 }]}>{book.reserved_by_me ? 'Lịch của bạn' : 'Đã có lịch nhận'} · {dateText(book.reserved_until)}</Text> : <Text style={[s.badge, book.location.type === 'student' && { color: '#4F46C8', backgroundColor: '#E5E7FF' }]}>{book.location.type === 'student' ? 'Sinh viên đang giữ' + (book.location.campus ? ' · ' + book.location.campus : '') : book.location.name || 'Chưa tiếp nhận'}</Text>)}
    </View></Pressable>{children}</Card>;
}
export function AppHeader({ title, back, right, left }: { title: string; back?: boolean; right?: ReactNode; left?: ReactNode }) { return <SafeAreaView edges={['top', 'left', 'right']} style={{ backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: colors.line }}><View style={[s.row, { minHeight: 60, paddingHorizontal: 12, paddingVertical: 8, gap: 8 }]}>{back ? <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={() => router.canGoBack() ? router.back() : router.replace('/')} style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 22, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}><Ionicons accessible={false} aria-hidden name="chevron-back" color={colors.ink} size={23} /></Pressable> : left}{title === "Smart Text-Cycle" && <Image source={require("../../assets/brand-mark.png")} accessible={false} style={{ width: 28, height: 32, flexShrink: 0, tintColor: colors.teal }} resizeMode="contain" />}<Text style={[s.heading, { flex: 1, minWidth: 0, textAlign: back ? 'center' : 'left', color: title === 'Smart Text-Cycle' ? colors.teal : colors.ink }, title === 'Smart Text-Cycle' && { fontSize: 17, lineHeight: 22 }]} numberOfLines={title === 'Smart Text-Cycle' ? 2 : 1}>{title}</Text><View style={{ flexShrink: 0 }}>{right || (back ? <View style={{ width: 44 }} /> : null)}</View></View></SafeAreaView>; }
