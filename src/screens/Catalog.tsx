import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLoad, useSession } from '../lib/session';
import type { Book, Locations, Page, Profile } from '../lib/types';
import { bookStatus } from '../lib/time';
import { AppHeader, AuthNeeded, BookCard, Button, Choices, Empty, Loading, Notice, Screen, colors, s } from '../components/ui';
import { AccountMenu, SearchField, SelectField } from '../components/controls';

export default function Catalog({ admin = false }: { admin?: boolean }) {
  const { user } = useSession();
  const [q, setQ] = useState(''); const [search, setSearch] = useState(''); const [campus, setCampus] = useState(''); const [location, setLocation] = useState(''); const [status, setStatus] = useState(''); const [qr, setQr] = useState(''); const [page, setPage] = useState(1);
  useEffect(() => { const timer = setTimeout(() => { setSearch(q.trim()); setPage(1); }, 300); return () => clearTimeout(timer); }, [q]);
  const locations = useLoad<{ data: Locations }>('/locations');
  const profile = useLoad<{ data: Profile }>(!admin && user?.role === 'student' ? '/profile' : null);
  const params = new URLSearchParams({ q: search, campus, location, status, qr, page: String(page) });
  const list = useLoad<Page<Book>>(admin && user?.role !== 'admin' ? null : (admin ? '/admin' : '') + '/books?' + params);
  if (!user || (admin && user.role !== 'admin')) { return <AuthNeeded admin={admin} />; }
  if (!admin && user.role === 'admin') { return <Redirect href="/review" />; }
  const clear = () => { setQ(''); setCampus(''); setLocation(''); setStatus(''); setQr(''); setPage(1); };
  return <View style={s.screen}>{!admin && <AppHeader title="Smart Text-Cycle" right={<View style={s.row}><Text style={[s.badge, { borderRadius: 22, paddingHorizontal: 12, paddingVertical: 7 }]}>{profile.data?.data.balance ?? '…'} point</Text><AccountMenu /></View>} />}
    <Screen><SearchField placeholder={admin ? 'Tìm mã/tên sách hoặc tác giả' : 'Tìm tên sách'} value={q} onChange={setQ} />
      {admin ? <><Button title="Tra mã sách" secondary onPress={() => router.push('/scan')} /><SelectField label="Trạng thái duyệt" values={[["", "Tất cả trạng thái"], ...['PENDING', 'APPROVED_AWAITING_QR', 'ACTIVE', 'REJECTED', 'ARCHIVED'].map(v => [v, bookStatus[v]] as [string, string])]} value={status} onChange={v => { setStatus(v); setPage(1); }} /><SelectField label="Tình trạng QR" values={[["", "Tất cả tình trạng QR"], ["missing", "Chưa tạo QR"], ["generated", "Đã tạo, chưa dán"], ["applied", "Đã dán QR"]]} value={qr} onChange={v => { setQr(v); setPage(1); }} /></> : <><Button title="Đóng góp sách" icon="add-outline" onPress={() => router.push('/contribute')} /><Choices label="Vị trí sách" values={[["", "Tất cả"], ["hub", "Ở hub"], ["student", "Sinh viên đang giữ"]]} value={location} onChange={v => { setLocation(v); setPage(1); }} /></>}
      <View style={[s.between, { flexWrap: 'wrap', gap: 8 }]}>{!admin && <SelectField compact label="Cơ sở UEH" values={[["", "Cơ sở UEH"], ...(locations.data?.data.campuses || []).map(v => [v, v] as [string, string])]} value={campus} onChange={v => { setCampus(v); setPage(1); }} />}<Text style={[s.muted, { marginLeft: 'auto' }]}>{list.data?.meta.total ?? '…'} sách</Text>{!!(q || campus || location || status || qr) && <Pressable accessibilityRole="button" onPress={clear} style={{ minHeight: 44, minWidth: 44, paddingHorizontal: 8, justifyContent: 'center' }}><Text style={{ ...s.text, color: colors.teal }}>Xóa lọc</Text></Pressable>}</View>
      {list.error ? <Notice text="Không tải được danh sách. Kiểm tra kết nối mạng rồi thử lại." retry={() => void list.reload()} /> : list.loading ? <Loading /> : list.data && <>{list.data.data.length ? list.data.data.map(book => <BookCard key={book.id} book={book} />) : <Empty text={q || campus || location ? 'Không tìm thấy sách phù hợp bộ lọc. Thử đổi từ khóa hoặc xóa bộ lọc.' : 'Hiện chưa có sách nào để mượn. Hãy quay lại sau hoặc đóng góp sách.'} />}{list.data.meta.last_page > 1 && <View style={s.between}><Button title="Trang trước" secondary disabled={page <= 1} onPress={() => setPage(page - 1)} /><Text style={s.muted}>{page} / {list.data.meta.last_page}</Text><Button title="Trang sau" secondary disabled={page >= list.data.meta.last_page} onPress={() => setPage(page + 1)} /></View>}</>}
      {admin && <View style={{ height: 60 }} />}
    </Screen>
    {admin && <Pressable accessibilityRole="button" accessibilityLabel="Thêm sách" onPress={() => router.push('/contribute')} style={{ position: 'absolute', right: 16, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' }}><Ionicons accessible={false} aria-hidden name="add" color="#FFFFFF" size={28} /></Pressable>}
  </View>;
}
