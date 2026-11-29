import { useState, type KeyboardEvent } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { api } from '../lib/api';
import { useLoad, useSession } from '../lib/session';
import type { Book, Locations, Profile as ProfileData } from '../lib/types';
import { dateText, bookStatus, validateDailyHours } from '../lib/time';
import DateTimeField from '../components/DateTimeField';
import { SelectField } from '../components/controls';
import { Action, AuthNeeded, BookCard, Button, Card, Empty, Field, Loading, Notice, Screen, Sheet, colors, s, statusColors } from '../components/ui';

function Lending({ book, contact, campuses, reload }: { book: Book; contact: string; campuses: string[]; reload: () => Promise<void> }) {
  const [edit, setEdit] = useState(false); const [returnHub, setReturnHub] = useState(false); const [campus, setCampus] = useState(book.location.campus || ''); const [channel, setChannel] = useState(contact);
  const [opensAt, setOpensAt] = useState(book.location.opens_at || '09:00'); const [closesAt, setClosesAt] = useState(book.location.closes_at || '17:00');
  let hoursError = '';
  try { validateDailyHours(opensAt, closesAt); } catch (error) { hoursError = (error as Error).message; }
  return <>
    {book.is_lendable && <Text style={s.muted}>{book.location.opens_at && book.location.closes_at ? `Nhận sách ${book.location.opens_at}–${book.location.closes_at} hằng ngày · Giờ Việt Nam` : 'Cập nhật khung giờ để người khác đặt lịch nhận.'}</Text>}
    <View style={s.row}><View style={{ flex: 1 }}><Button title={book.is_lendable ? 'Quản lý cho mượn' : 'Cho mượn tiếp'} secondary onPress={() => setEdit(true)} /></View><View style={{ flex: 1 }}><Button title="Trả hub" secondary onPress={() => setReturnHub(true)} /></View></View>
    <Sheet visible={edit} title="Cho mượn tiếp" onClose={() => setEdit(false)} bottom>
      <Text style={s.heading}>{book.title}</Text><SelectField inline label="Cơ sở bàn giao" values={campuses.map(v => [v, v])} value={campus} onChange={setCampus} /><Field label="Kênh liên hệ" value={channel} onChangeText={setChannel} />
      <Text style={s.text}>Khung giờ bàn giao hằng ngày</Text>
      <View style={s.row}><View style={{ flex: 1 }}><DateTimeField label="Từ giờ" mode="time" value={opensAt} onChange={setOpensAt} /></View><View style={{ flex: 1 }}><DateTimeField label="Đến giờ" mode="time" value={closesAt} onChange={setClosesAt} /></View></View>
      <Text style={s.muted}>Lặp mỗi ngày theo giờ Việt Nam. Người đặt chỉ được chọn trong khoảng này. Giờ tự xóa khi sách chuyển người giữ hoặc về hub.</Text>{!!hoursError && <Notice text={hoursError} />}
      <Text style={s.muted}>Bạn vẫn giữ sách đến khi người đặt quét và xác nhận nhận.</Text><Action title="Xác nhận cho mượn tiếp" disabled={!campus || !channel.trim() || !!hoursError} run={async () => { await api(`/books/${book.id}/lending`, 'POST', { available: true, campus, contact: channel.trim(), handover_opens_at: opensAt, handover_closes_at: closesAt }); setEdit(false); await reload(); }} />{!!book.is_lendable && <Action title="Tắt cho mượn tiếp" secondary run={async () => { await api(`/books/${book.id}/lending`, 'POST', { available: false }); setEdit(false); await reload(); }} />}
    </Sheet>
    <Sheet visible={returnHub} title="Trả sách về hub" onClose={() => setReturnHub(false)}><Text style={s.text}>Mang sách tới hub để Admin kiểm tra và tiếp nhận. Sách sẽ rời mục đang giữ sau khi Admin xác nhận; point không thay đổi.</Text><Button title="Đã hiểu" onPress={() => setReturnHub(false)} /></Sheet>
  </>;
}

export default function Profile() {
  const { user } = useSession();
  const profile = useLoad<{ data: ProfileData }>(user?.role === 'student' ? '/profile' : null); const locations = useLoad<{ data: Locations }>('/locations');
  const { tab: requestedTab } = useLocalSearchParams<{ tab?: string }>();
  const tab = ['contributions', 'reservations', 'ledger'].includes(requestedTab || '') ? requestedTab : 'holding';
  const setTab = (value: string) => router.setParams({ tab: value });
  function moveTab(event: KeyboardEvent<HTMLElement>) {
    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'));
    const index = tabs.indexOf(event.target as HTMLElement);
    if (index < 0) { return; }
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length : -1;
    if (next < 0) { return; }
    event.preventDefault();
    tabs[next].focus();
    tabs[next].click();
  }
  if (user?.role === 'admin') { return <Redirect href="/review" />; }
  if (!user) { return <AuthNeeded />; }
  const p = profile.data?.data;
  const tabNavigation = <ScrollView accessibilityRole="tablist" accessibilityLabel="Thông tin cá nhân" horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ minWidth: '100%', backgroundColor: '#FFFFFF' }}>{[["holding", "Sách đang giữ"], ["contributions", "Đóng góp"], ["reservations", "Lịch nhận"], ["ledger", "Lịch sử"]].map(([key, label]) => <Pressable key={key} id={`profile-tab-${key}`} accessibilityRole="tab" aria-selected={tab === key} aria-controls="profile-panel" tabIndex={tab === key ? 0 : -1} onPress={() => setTab(key)} style={{ flexGrow: 1, flexShrink: 0, minHeight: 48, paddingHorizontal: 12, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: tab === key ? colors.teal : 'transparent' }}><Text style={{ fontSize: 12, color: tab === key ? colors.teal : colors.muted, fontWeight: tab === key ? '700' : '400', textAlign: 'center' }}>{label}</Text></Pressable>)}</ScrollView>;
  return <Screen>{!!profile.error && <Notice text={profile.error} retry={() => void profile.reload()} />}{profile.loading && !p ? <Loading /> : p && <>
    <Card><View style={s.row}><View style={{ backgroundColor: '#E6F4F1', width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' }}><Text style={{ color: colors.teal, fontWeight: '700' }}>{user.name.trim().split(/\s+/).slice(-2).map(v => v[0]).join('').toUpperCase()}</Text></View><View style={{ flex: 1 }}><Text style={[s.heading, { fontSize: 16 }]}>{user.name}</Text><Text style={s.muted}>MSSV {p.student_code} · {p.semester.code}{'\n'}{user.email}</Text></View></View>
      <View style={[s.between, { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 12 }]}><Text style={s.muted}>Point hiện có</Text><Text style={[s.heading, { color: colors.teal }]}>{p.balance} point</Text></View><Text style={s.muted}>{p.semester.ratio_confirmed ? `Tỷ lệ quy đổi: ${p.semester.ratio} ĐRL / point` : 'ĐRL quy đổi: chờ xác nhận tỷ lệ R.'}</Text>
    </Card>
    {Platform.OS === 'web' ? <div onKeyDown={moveTab}>{tabNavigation}</div> : tabNavigation}
    <View id="profile-panel" role="tabpanel" aria-labelledby={`profile-tab-${tab}`} style={{ gap: 12 }}>
    {tab === 'holding' && <>{p.incoming.length > 0 && <Card><Text style={s.heading}>Lịch đến nhận sách bạn đang giữ</Text>{p.incoming.map(r => <View key={r.id} style={{ gap: 4 }}><Text style={s.text}>{r.title} · {r.name}</Text><Text style={s.muted}>{dateText(r.starts_at)} – {dateText(r.ends_at)}{'\n'}{r.contact}</Text></View>)}</Card>}{p.holding.length ? p.holding.map(b => <BookCard key={b.id} book={b} context="holding"><Lending book={b} contact={p.contact || ''} campuses={locations.data?.data.campuses || []} reload={profile.reload} /></BookCard>) : <Empty text="Bạn chưa giữ cuốn sách nào." />}</>}
    {tab === 'contributions' && <><View style={s.between}><Text style={s.heading}>Sách tôi đóng góp</Text><Text style={s.muted}>{p.contributions.length} hồ sơ</Text></View>{p.contributions.length ? p.contributions.map(b => <BookCard key={b.id} book={b} context="contribution">{b.applied_at && <Text style={s.muted}>Tiếp nhận {dateText(b.applied_at)} · Point đã ghi vào số dư</Text>}{b.status === 'PENDING' && <Text style={s.muted}>Admin đang xem xét sách của bạn. Kết quả hiển thị tại đây.</Text>}{!!b.rejection_reason && <Notice text={`Lý do từ chối: ${b.rejection_reason}`} />}{['PENDING', 'REJECTED'].includes(b.status) && <Button title="Sửa và gửi lại" onPress={() => router.push({ pathname: '/contribute', params: { id: b.id } })} />}</BookCard>) : <Empty text="Chưa có hồ sơ đóng góp." />}<Button title="Đóng góp sách" onPress={() => router.push('/contribute')} /></>}
    {tab === 'reservations' && (p.reservations.length ? p.reservations.map(r => <Card key={r.id}><View style={s.between}><Text style={[s.heading, { flex: 1 }]}>{r.title}</Text><Text style={[s.badge, statusColors[r.status === 'ACTIVE' ? 'HOLDING' : r.status]]}>{r.status === 'ACTIVE' ? 'Đang giữ chỗ' : bookStatus[r.status]}</Text></View><Text style={s.text}>{dateText(r.starts_at)} – {dateText(r.ends_at)}</Text><Text style={s.muted}>{r.pickup_location}{'\n'}Giữ chỗ đến {dateText(r.expires_at)}</Text>{!!r.cancellation_reason && <Text style={s.muted}>Lý do hủy: {r.cancellation_reason}</Text>}<Button title="Xem thông tin sách" secondary onPress={() => router.push(`/book/${r.book_id}`)} />{r.status === 'ACTIVE' && <><Button title="Quét QR khi nhận sách" onPress={() => router.push('/scan')} /><Action title="Hủy lịch nhận" secondary danger confirm="Hủy lịch nhận này? Sách sẽ mở lại cho người khác nếu đủ điều kiện. Không trừ point." run={async () => { await api(`/reservations/${r.id}/cancel`, 'POST'); await profile.reload(); }} /></>}</Card>) : <Empty text="Bạn chưa đặt lịch nhận sách." />)}
    {tab === 'ledger' && <><Card style={{ backgroundColor: '#E6F4F1' }}><Text style={s.muted}>Số dư hiện tại</Text><Text style={[s.title, { color: colors.teal }]}>{p.balance} point</Text></Card><View style={s.between}><Text style={s.heading}>Lịch sử cộng/trừ</Text><Text style={s.badge}>{p.semester.code}</Text></View>{p.ledger.length ? <Card>{p.ledger.map(l => <View key={l.id} style={[s.row, { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line }]}><View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: l.amount > 0 ? '#D8F5E3' : '#FEECE9', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: l.amount > 0 ? colors.teal : colors.red, fontSize: 22, fontWeight: '600' }}>{l.amount > 0 ? '+' : '−'}</Text></View><View style={{ flex: 1 }}><Text style={[s.text, { fontWeight: '600' }]}>{l.description}</Text>{!!l.title && <Text style={s.muted}>{l.title}</Text>}<Text style={s.muted}>{dateText(l.created_at)}</Text></View><Text style={{ ...s.text, color: l.amount > 0 ? colors.teal : colors.red, fontWeight: '700' }}>{l.amount > 0 ? '+' : ''}{l.amount}</Text></View>)}</Card> : <Empty text="Chưa có giao dịch point trong kỳ." />}<Text style={s.muted}>Lịch sử chỉ để xem, không thể chỉnh sửa hoặc xóa.</Text></>}
  </View></>}</Screen>;
}
