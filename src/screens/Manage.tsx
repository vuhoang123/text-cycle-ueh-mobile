import { useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { api } from '../lib/api';
import { useLoad, useSession } from '../lib/session';
import type { Book, Hub, Ledger, Locations, Student } from '../lib/types';
import { bookStatus, dateText } from '../lib/time';
import DateTimeField from '../components/DateTimeField';
import { SelectField } from '../components/controls';
import { Action, AuthNeeded, Button, Card, Empty, Field, Loading, Notice, Screen, colors, s } from '../components/ui';

export default function Manage() {
  const { user } = useSession();
  const { section, id } = useLocalSearchParams<{ section: string; id?: string }>();
  const list = useLoad<{ data: (Student | Hub)[] }>(user?.role === 'admin' && id && ['students', 'hubs'].includes(section) ? `/admin/${section}` : null);
  if (user?.role !== 'admin') { return <AuthNeeded admin />; }
  if (!['students', 'hubs'].includes(section)) { return <Screen><Notice text="Mục quản lý không hợp lệ." /></Screen>; }
  if (id && list.error) { return <Screen><Notice text={list.error} retry={() => void list.reload()} /></Screen>; }
  if (id && !list.data) { return <Screen><Loading /></Screen>; }
  const existing = list.data?.data.find(u => String(u.id) === id);
  if (id && !existing) { return <Screen><Notice text="Không tìm thấy thông tin." /></Screen>; }
  return <ManageForm key={`${section}-${id || 'new'}`} existing={existing} />;
}

function ManageForm({ existing }: { existing?: Student | Hub }) {
  const { section, id } = useLocalSearchParams<{ section: string; id?: string }>(); const student = section === 'students';
  const detail = useLoad<{ data: { holding: Book[]; contributions: Book[]; ledger: Ledger[] } }>(student && id ? `/admin/students/${id}` : null);
  const locations = useLoad<{ data: Locations }>('/locations');
  const u = student ? existing as Student | undefined : undefined; const h = !student ? existing as Hub | undefined : undefined;
  const [editing, setEditing] = useState(!existing || !student);
  const [name, setName] = useState(existing?.name || ''); const [email, setEmail] = useState(u?.email || ''); const [studentCode, setStudentCode] = useState(u?.student_code || ''); const [contact, setContact] = useState(existing?.contact || ''); const [campus, setCampus] = useState(h?.campus || ''); const [address, setAddress] = useState(h?.address || ''); const [location, setLocation] = useState(h?.location || ''); const [opens, setOpens] = useState(h?.opens_at || '08:00'); const [closes, setCloses] = useState(h?.closes_at || '17:00'); const [active, setActive] = useState(existing ? !!existing.is_active : true);
  const payload = { name: name.trim(), contact: contact.trim(), is_active: active, ...(student ? { email: email.trim(), student_code: studentCode.trim() } : { campus, address: address.trim(), location: location.trim(), opens_at: opens, closes_at: closes }) };
  function cancel() {
    if (student && existing) { setName(existing.name); setEmail(u!.email); setStudentCode(u!.student_code); setContact(existing.contact || ''); setActive(!!existing.is_active); setEditing(false); }
    else { router.back(); }
  }
  if (student && existing && !editing) {
    const d = detail.data?.data;
    const books = (rows: Book[] | undefined, holding = false) => rows?.length ? rows.map(b => <Pressable key={b.id} accessibilityRole="button" onPress={() => router.push(`/book/${b.id}`)}><Card><View style={s.between}><View style={{ flex: 1 }}><Text style={[s.text, { fontWeight: '600' }]}>{b.title}</Text>{holding && b.received_at && <Text style={s.muted}>Nhận ngày {dateText(b.received_at)}</Text>}</View><Text style={s.badge}>{holding ? 'Đang giữ' : bookStatus[b.status]}</Text></View></Card></Pressable>) : <Empty />;
    return <Screen footer={<><Button title="Sửa thông tin" secondary onPress={() => setEditing(true)} /><Action title={existing.is_active ? 'Ngừng hoạt động' : 'Bật hoạt động'} secondary danger={!!existing.is_active} confirm={existing.is_active ? `Ngừng hoạt động ${existing.name}? Tài khoản sẽ không đặt hay đóng góp sách được nữa. Lịch sử vẫn được giữ. Cần xử lý sách và lịch đang mở trước.` : `Bật lại tài khoản ${existing.name}?`} run={async () => { await api(`/admin/students/${id}`, 'PUT', { ...payload, is_active: !existing.is_active }); router.back(); }} /></>}>
      <Stack.Screen options={{ title: 'Chi tiết sinh viên' }} /><View style={s.row}><View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#FFFFFF', fontWeight: '700' }}>{existing.name.split(/\s+/).slice(-2).map(v => v[0]).join('')}</Text></View><View style={{ flex: 1 }}><Text style={s.heading}>{existing.name}</Text><Text style={s.muted}>MSSV {u?.student_code}</Text></View></View>
      <Text style={s.muted}>{u?.email}{contact ? ` · ${contact}` : ''}</Text><View style={s.row}><Card style={{ flex: 1, backgroundColor: '#E6F4F1' }}><Text style={[s.title, { textAlign: 'center', color: colors.teal }]}>{u?.balance}</Text><Text style={[s.muted, { textAlign: 'center' }]}>point còn lại</Text></Card><Card style={{ flex: 1, backgroundColor: '#E5E7FF' }}><Text style={[s.title, { textAlign: 'center', color: '#4F46C8' }]}>{u?.holding_count}</Text><Text style={[s.muted, { textAlign: 'center' }]}>sách đang giữ</Text></Card></View>
      {!!detail.error && <Notice text={detail.error} retry={() => void detail.reload()} />}{detail.loading ? <Loading /> : <><Text style={s.heading}>Sách đang giữ</Text>{books(d?.holding, true)}<Text style={s.heading}>Sách đã đóng góp</Text>{books(d?.contributions)}<Text style={s.heading}>Lịch sử point (chỉ xem)</Text>{d?.ledger.length ? d.ledger.map(l => <View key={l.id} style={[s.row, { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line }]}><Text style={s.muted}>{dateText(l.created_at)}</Text><Text style={[s.text, { flex: 1 }]}>{l.description}</Text><Text style={{ ...s.text, color: l.amount > 0 ? colors.teal : colors.red, fontWeight: '600' }}>{l.amount > 0 ? '+' : ''}{l.amount}</Text></View>) : <Empty />}</>}
    </Screen>;
  }
  return <Screen footer={<View style={s.row}><View style={{ flex: 1 }}><Button title="Hủy" secondary onPress={cancel} /></View><View style={{ flex: 2 }}><Action title={id ? 'Lưu thay đổi' : student ? 'Thêm sinh viên' : 'Lưu hub'} confirm={!active ? 'Lưu thông tin và ngừng hoạt động? Các lịch đang mở và sách đang giữ phải được xử lý trước.' : 'Lưu thông tin này?'} disabled={!name.trim() || (student ? !email.trim() || !studentCode.trim() : !campus || !address.trim() || !location.trim() || !contact.trim())} run={async () => { await api(`/admin/${section}${id ? `/${id}` : ''}`, id ? 'PUT' : 'POST', payload); router.back(); }} /></View></View>}>
    <Stack.Screen options={{ title: `${id ? 'Sửa' : 'Thêm'} ${student ? 'sinh viên' : 'hub'}` }} />
    <Field label={student ? 'Họ và tên *' : 'Tên hub *'} value={name} onChangeText={setName} />
    {student ? <><Field label="MSSV *" value={studentCode} keyboardType="number-pad" onChangeText={setStudentCode} /><Field label="Email *" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} /></> : <><SelectField label="Cơ sở UEH *" values={(locations.data?.data.campuses || []).map(v => [v, v])} value={campus} onChange={setCampus} /><Field label="Địa chỉ *" value={address} onChangeText={setAddress} /><Field label="Quầy / Phòng / Tầng *" value={location} onChangeText={setLocation} /><View style={s.row}><View style={{ flex: 1 }}><DateTimeField label="Mở cửa *" mode="time" value={opens} onChange={setOpens} /></View><View style={{ flex: 1 }}><DateTimeField label="Đóng cửa *" mode="time" value={closes} onChange={setCloses} /></View></View></>}
    <Field label={student ? 'Liên hệ (Zalo/SĐT)' : 'Liên hệ *'} value={contact} onChangeText={setContact} />
    {student && existing && <><Text style={s.text}>Point còn lại</Text><Text style={[s.input, { backgroundColor: '#EDF0F2', color: colors.muted }]}>{u?.balance} (hệ thống tính, không sửa được)</Text></>}
    <View style={[s.between, { paddingVertical: 12 }]}><Text style={[s.text, { flex: 1 }]}>{student ? 'Tài khoản hoạt động' : 'Cho phép nhận sách tại hub này'}</Text><Switch accessibilityLabel={student ? 'Tài khoản hoạt động' : 'Cho phép nhận sách tại hub này'} value={active} onValueChange={setActive} trackColor={{ false: '#D1D5DB', true: colors.teal }} /></View>
  </Screen>;
}
