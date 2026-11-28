import { useCallback, useRef, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import { api, ApiError } from '../lib/api';
import { useLoad, useSession } from '../lib/session';
import type { Book, Profile, Receipt } from '../lib/types';
import { dateText } from '../lib/time';
import { Action, AuthNeeded, BookCard, Button, Card, Field, Notice, Screen, Sheet, colors, s } from '../components/ui';

export default function Scan() {
  const { user } = useSession(); const [permission, requestPermission] = useCameraPermissions();
  const profile = useLoad<{ data: Profile }>(user?.role === 'student' ? '/profile' : null);
  const [focused, setFocused] = useState(false); const [camera, setCamera] = useState(true); const [manual, setManual] = useState(false); const [code, setCode] = useState(''); const [receipt, setReceipt] = useState<Receipt | null>(null); const [done, setDone] = useState(false); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<{ code: string; message: string; balance?: number } | null>(null);
  const gate = useRef(false);
  useFocusEffect(useCallback(() => { setFocused(true); setCamera(true); return () => { setFocused(false); setCamera(false); }; }, []));
  async function preview(value: string) {
    if (gate.current) { return; } gate.current = true; setBusy(true); setError(''); setCamera(false);
    try {
      if (!value.trim()) { throw new Error('Nhập mã sách trên tem hoặc quét QR.'); }
      setCode(value.trim());
      if (user?.role === 'admin') { const b = (await api<{ data: Book }>(`/admin/lookup?code=${encodeURIComponent(value.trim())}`)).data; setManual(false); router.push(`/book/${b.id}`); }
      else { const result = (await api<{ data: Receipt }>('/receipts/preview', 'POST', { code: value.trim() })).data; setReceipt(result); setManual(false); if (!result.can_confirm) { setFailure({ code: 'insufficient_points', message: `Bạn cần thêm ${result.reservation.cost - result.balance} point. Hãy đóng góp sách để tích lũy point.`, balance: result.balance }); } }
    } catch (e) {
      if (user?.role === 'admin') { throw e; }
      setManual(false); setFailure({ code: e instanceof ApiError ? e.code || 'cannot_check' : 'connection', message: (e as Error).message, balance: e instanceof ApiError ? e.balance : undefined });
    } finally { gate.current = false; setBusy(false); }
  }
  function reset() { setDone(false); setReceipt(null); setFailure(null); setCode(''); setError(''); setCamera(true); }
  if (!user) { return <AuthNeeded />; }
  const activeReservations = profile.data?.data.reservations.filter(r => r.status === 'ACTIVE') || [];
  const active = activeReservations[0];
  if (failure) {
    const titles: Record<string, string> = { unknown_code: 'Không nhận ra mã QR', unavailable: 'Sách chưa sẵn sàng', reserved_other: 'Sách đã có người đặt', expired: 'Lịch nhận đã hết hiệu lực', wrong_book: 'Mã không đúng sách đã đặt', insufficient_points: 'Bạn chưa đủ point', connection: 'Không kiểm tra được mã', cannot_check: 'Chưa thể nhận sách' };
    const balance = failure.balance ?? profile.data?.data.balance;
    return <Screen footer={failure.code === 'insufficient_points' ? <Button title="Đóng góp sách" onPress={() => { reset(); router.push('/contribute'); }} /> : <><Button title="Quét lại" onPress={reset} /><Button title="Xem lịch nhận" secondary onPress={() => { reset(); router.navigate({ pathname: '/profile', params: { tab: 'reservations' } }); }} /></>}><View style={{ alignItems: 'center', paddingVertical: 32, gap: 20 }}><View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center' }}><Ionicons accessible={false} aria-hidden name="alert" size={40} color={colors.red} /></View><Text style={[s.title, { textAlign: 'center' }]}>{titles[failure.code] || titles.cannot_check}</Text><Text style={[s.text, { textAlign: 'center' }]}>{failure.message}</Text></View><Card><Text style={[s.text, { textAlign: 'center', fontWeight: '600' }]}>Sách chưa được chuyển cho bạn</Text>{balance !== undefined && <Text style={[s.muted, { textAlign: 'center' }]}>Số dư của bạn: {balance} point (không đổi)</Text>}<Text style={[s.muted, { textAlign: 'center' }]}>Chưa có point nào bị trừ.</Text></Card></Screen>;
  }
  if (done) {
    return <Screen footer={<><Button title="Xem sách đang giữ" onPress={() => { reset(); router.replace({ pathname: '/profile', params: { tab: 'holding' } }); }} /><Button title="Quét cuốn khác" secondary onPress={reset} /></>}><View style={{ alignItems: 'center', paddingVertical: 36, gap: 16 }}><Ionicons accessible={false} aria-hidden name="checkmark-circle" size={72} color={colors.teal} /><Text style={s.title}>Nhận sách thành công</Text><Text style={s.text}>Sách đã chuyển vào mục đang giữ.</Text><Text style={s.muted}>Đã trừ {receipt?.reservation.cost} point · Số dư còn {receipt?.balance_after} point</Text></View>{receipt && <BookCard book={receipt.book} />}</Screen>;
  }
  if (receipt) {
    return <Screen footer={<><Text style={[s.text, { fontWeight: '600' }]}>Trừ {receipt.reservation.cost} point · Số dư sau nhận {receipt.balance_after} point</Text><Action title={`Xác nhận mượn · ${receipt.reservation.cost} point`} disabled={!receipt.can_confirm} run={async () => { await api(`/receipts/${receipt.reservation.id}/confirm`, 'POST', { code, confirmed: true }); setDone(true); await profile.reload(); }} /><Button title="Quay lại kiểm tra mã" secondary onPress={reset} /></>}>
      <BookCard book={receipt.book} /><Card><Text style={[s.text, { fontWeight: '600' }]}>Người nhận (từ tài khoản)</Text><Text style={s.text}>{user.name}</Text><Text style={s.muted}>{profile.data?.data.student_code ? `MSSV ${profile.data.data.student_code}` : user.email}</Text></Card>
      <Card><Text style={[s.text, { fontWeight: '600' }]}>Lịch hiệu lực</Text><Text style={s.text}>Hẹn nhận: {dateText(receipt.reservation.starts_at)} – {dateText(receipt.reservation.ends_at)}</Text><Text style={s.muted}>Giữ chỗ đến {dateText(receipt.reservation.expires_at)}</Text></Card>
      <Card style={{ backgroundColor: '#E6F4F1' }}><View style={s.between}><Text style={s.text}>Point trừ</Text><Text style={[s.text, { fontWeight: '700' }]}>−{receipt.reservation.cost} point</Text></View><View style={s.between}><Text style={s.text}>Số dư sau nhận</Text><Text style={[s.heading, { color: colors.teal }]}>{receipt.balance_after} point</Text></View></Card><Text style={s.muted}>Quét được mã chưa đồng nghĩa đã nhận. Kiểm tra đúng sách thực tế trước khi xác nhận.</Text>{!receipt.can_confirm && <Notice text="Số dư hiện tại không đủ để nhận sách." />}
    </Screen>;
  }
  return <View style={{ flex: 1, backgroundColor: '#101D20' }}>
    {focused && camera && permission?.granted && !manual && <CameraView style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={({ data }) => { if (!gate.current) { void preview(data).catch(e => setError((e as Error).message)); } }} onMountError={() => { setCamera(false); setError('Không mở được camera. Dùng nhập mã sách hoặc kiểm tra quyền camera.'); }} />}
    <View style={{ flex: 1, padding: 16, justifyContent: 'space-between', gap: 16 }}>
      {active ? <Card>{activeReservations.length === 1 ? <><Text style={[s.text, { fontWeight: '700' }]}>Lịch hiệu lực · {active.title}</Text><Text style={s.muted}>Hẹn nhận: {dateText(active.starts_at)} – {dateText(active.ends_at)}{'\n'}Giữ chỗ đến: {dateText(active.expires_at)}</Text></> : <><Text style={[s.text, { fontWeight: '700' }]}>{activeReservations.length} lịch nhận hiệu lực</Text><Text style={s.muted}>Quét QR của cuốn sách bạn đang nhận.</Text><Button title="Xem lịch nhận" secondary onPress={() => router.navigate({ pathname: '/profile', params: { tab: 'reservations' } })} /></>}</Card> : <Text style={{ ...s.text, color: '#FFFFFF', textAlign: 'center' }}>{user.role === 'admin' ? 'Quét QR để tra thông tin sách.' : 'Quét QR dán trên cuốn sách đã đặt lịch.'}</Text>}
      <View pointerEvents="none" style={{ alignItems: 'center', gap: 24 }}><View style={{ width: 220, height: 220, borderRadius: 16, borderWidth: 3, borderColor: '#5EEAD4', alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 190, height: 2, backgroundColor: '#5EEAD4' }} /></View><Text style={{ ...s.text, color: '#FFFFFF', backgroundColor: '#00000080', paddingHorizontal: 20, paddingVertical: 8, borderRadius: 24 }}>{busy ? 'Đang kiểm tra mã…' : 'Quét QR dán trên cuốn sách'}</Text></View>
      <View style={{ gap: 10 }}>{!!error && <Notice text={error} />}{!!profile.error && <Notice text={profile.error} retry={() => void profile.reload()} />}{(!camera || !permission?.granted) && <Action title="Mở camera quét QR" run={async () => { const p = permission?.granted ? permission : await requestPermission(); if (!p.granted) { throw new Error('Chưa cho phép camera. Mở cài đặt hoặc dùng nhập mã sách.'); } setCamera(true); setError(''); }} />}{!!permission && !permission.granted && !permission.canAskAgain && <Button title="Mở cài đặt camera" secondary onPress={() => void Linking.openSettings().catch(() => setError('Cho phép camera trong cài đặt trình duyệt.'))} />}</View>
    </View>
    <View style={{ backgroundColor: '#FFFFFF', padding: 16 }}><Button title="Nhập mã sách" secondary disabled={busy} onPress={() => setManual(true)} /></View>
    <Sheet visible={manual} title="Nhập mã sách" onClose={() => { if (!busy) { setManual(false); } }} bottom><Text style={s.muted}>Nhập mã BK-… in trên tem sách.</Text><Field label="Mã sách / nội dung QR" autoCapitalize="characters" value={code} onChangeText={setCode} placeholder="BK-000001" /><Action title="Tiếp tục" disabled={!code.trim()} run={() => preview(code)} /></Sheet>
  </View>;
}
