import { useEffect, useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { api } from '../lib/api';
import { useLoad, useSession } from '../lib/session';
import type { Hub, Reservation, Student } from '../lib/types';
import { bookStatus, dateText } from '../lib/time';
import { SearchField } from '../components/controls';
import { Action, AuthNeeded, Button, Card, Choices, Empty, Field, Loading, Notice, Screen, Sheet, colors, s } from '../components/ui';

export default function AdminList({ section }: { section: 'students' | 'hubs' | 'reservations' }) {
  const { user } = useSession();
  const [q, setQ] = useState(''); const [query, setQuery] = useState(''); const [status, setStatus] = useState(''); const [studentFilter, setStudentFilter] = useState('');
  const [selected, setSelected] = useState<Reservation | null>(null); const [hub, setHub] = useState<Hub | null>(null); const [category, setCategory] = useState('request'); const [reason, setReason] = useState('');
  useEffect(() => { const timer = setTimeout(() => setQuery(q.trim()), 300); return () => clearTimeout(timer); }, [q]);
  const list = useLoad<{ data: (Student | Hub | Reservation)[] }>(user?.role === 'admin' ? `/admin/${section}?${new URLSearchParams({ q: query, status })}` : null);
  if (user?.role !== 'admin') { return <AuthNeeded admin />; }
  const rows = (list.data?.data || []).filter(row => section !== 'students' || !studentFilter || (studentFilter === 'holding' ? (row as Student).holding_count > 0 : (row as Student).balance <= 0));
  return <View style={s.screen}><Screen>
    <SearchField placeholder={section === 'students' ? 'Tìm theo tên hoặc MSSV' : section === 'hubs' ? 'Tìm theo tên hub' : 'Tìm theo tên hoặc mã sách'} value={q} onChange={setQ} />
    {section === 'students' && <Choices label="Lọc sinh viên" values={[["", "Tất cả"], ["holding", "Còn sách giữ"], ["zero", "Hết point"]]} value={studentFilter} onChange={setStudentFilter} />}
    {section === 'reservations' && <Choices label="Trạng thái lịch nhận" values={[["", "Tất cả"], ["ACTIVE", "Đang giữ chỗ"], ["COMPLETED", "Đã nhận"], ["CANCELLED", "Đã hủy"], ["EXPIRED", "Hết hạn"]]} value={status} onChange={setStatus} />}
    {!!list.error && <Notice text={list.error} retry={() => void list.reload()} />}{list.loading ? <Loading /> : rows.length ? rows.map(row => {
      if (section === 'students') {
        const u = row as Student;
        return <Pressable key={u.id} accessibilityRole="button" accessibilityLabel={`Xem sinh viên ${u.name}`} onPress={() => router.push({ pathname: '/manage', params: { section, id: u.id } })}><Card>
          <View style={s.between}><Text style={[s.heading, { flex: 1, fontSize: 16 }]}>{u.name}</Text><Text style={{ ...s.text, color: colors.teal, fontWeight: '600' }}>Xem ›</Text></View>
          <Text style={s.muted}>MSSV {u.student_code}{'\n'}{u.email}</Text><View style={[s.row, { flexWrap: 'wrap', gap: 6 }]}><Text style={s.badge}>{u.balance} point</Text><Text style={[s.badge, { color: '#4F46C8', backgroundColor: '#E5E7FF' }]}>{u.holding_count} sách đang giữ</Text>{!u.is_active && <Text style={[s.badge, { color: colors.red, backgroundColor: '#FEECE9' }]}>Đã ngừng</Text>}</View>
        </Card></Pressable>;
      }
      if (section === 'hubs') {
        const h = row as Hub;
        return <Card key={h.id}><View style={s.between}><Text style={[s.heading, { flex: 1, fontSize: 16 }]}>{h.name}</Text><Switch accessibilityLabel={`${h.is_active ? 'Tắt' : 'Bật'} ${h.name}`} value={!!h.is_active} onValueChange={() => setHub(h)} trackColor={{ false: '#D1D5DB', true: colors.teal }} /></View>
          <Text style={s.muted}>{h.campus} · {h.location}</Text><Text style={s.text}>Giờ nhận: {h.opens_at}–{h.closes_at}{'\n'}Liên hệ: {h.contact}</Text>
          <View style={s.between}><Text style={[s.muted, { color: h.is_active ? colors.teal : colors.muted }]}>{h.is_active ? 'Đang bật' : 'Đang tắt'}</Text><Pressable accessibilityRole="button" accessibilityLabel={`Sửa ${h.name}`} onPress={() => router.push({ pathname: '/manage', params: { section, id: h.id } })} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}><Text style={{ ...s.text, color: colors.teal, fontWeight: '600' }}>Sửa ›</Text></Pressable></View>
        </Card>;
      }
      const r = row as Reservation;
      return <Card key={r.id}><Text style={s.heading}>{r.title}</Text><Text style={s.badge}>{r.status === 'ACTIVE' ? 'Đang giữ chỗ' : bookStatus[r.status]}</Text><Text style={s.text}>{r.name} · {r.student_code}</Text><Text style={s.muted}>{r.contact || 'Chưa có liên hệ'}{'\n'}{dateText(r.starts_at)} – {dateText(r.ends_at)}{'\n'}{r.pickup_location}{'\n'}Giữ chỗ đến {dateText(r.expires_at)}</Text>{!!r.cancellation_reason && <Text style={s.muted}>Lý do hủy: {r.cancellation_reason}</Text>}<Button title="Xem sách" secondary onPress={() => router.push(`/book/${r.book_id}`)} />{r.status === 'ACTIVE' && <Button title="Hủy lịch nhận" secondary danger onPress={() => { setSelected(r); setReason(''); setCategory('request'); }} />}</Card>;
    }) : <Empty />}
    {section !== 'reservations' && <View style={{ height: 60 }} />}
  </Screen>
    {section !== 'reservations' && <Pressable accessibilityRole="button" accessibilityLabel={section === 'students' ? 'Thêm sinh viên' : 'Thêm hub'} onPress={() => router.push({ pathname: '/manage', params: { section } })} style={{ position: 'absolute', right: 16, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' }}><Ionicons accessible={false} aria-hidden name="add" color="#FFFFFF" size={28} /></Pressable>}
    <Sheet visible={!!hub} title={`${hub?.is_active ? 'Tắt' : 'Bật'} hub?`} onClose={() => setHub(null)}><Text style={s.text}>{hub?.name}{hub?.is_active ? ' sẽ ngừng nhận lịch mới. Không thể tắt hub còn lịch nhận hiệu lực.' : ' sẽ nhận lịch mới.'}</Text><Action key={hub?.id} title="Xác nhận" run={async () => { if (hub) { await api(`/admin/hubs/${hub.id}`, 'PUT', { ...hub, is_active: !hub.is_active }); setHub(null); await list.reload(); } }} /><Button title="Hủy" secondary onPress={() => setHub(null)} /></Sheet>
    <Sheet visible={!!selected} title="Hủy lịch nhận sách" onClose={() => setSelected(null)} bottom><Text style={s.heading}>{selected?.title}</Text><Choices label="Nhóm lý do hủy" values={[["request", "Người nhận yêu cầu"], ["hub_closed", "Hub đóng cửa"], ["book_unavailable", "Sách chưa sẵn sàng"], ["other", "Khác"]]} value={category} onChange={setCategory} /><Field label="Mô tả lý do *" value={reason} onChangeText={setReason} multiline /><Text style={s.muted}>{['hub_closed', 'book_unavailable'].includes(category) ? 'Hủy lịch và tạm khóa cho mượn cuốn này. Không trừ point.' : 'Hủy lịch và mở lại nhận đặt nếu sách đủ điều kiện. Không trừ point.'}</Text><Action key={selected?.id} title="Xác nhận hủy lịch" danger disabled={!reason.trim()} run={async () => { if (selected) { await api(`/admin/reservations/${selected.id}/cancel`, 'POST', { category, reason }); setSelected(null); await list.reload(); } }} /><Button title="Giữ lịch" secondary onPress={() => setSelected(null)} /></Sheet>
  </View>;
}
