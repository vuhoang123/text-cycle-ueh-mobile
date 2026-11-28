import { useId, useState } from 'react';
import { Image, Platform, Pressable, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { api, addPhoto } from '../lib/api';
import { useLoad, useSession } from '../lib/session';
import type { Book, Profile, Student } from '../lib/types';
import { Action, AuthNeeded, Button, Card, Field, Loading, Notice, Screen, Sheet, colors, s } from '../components/ui';
import { Checkbox, SelectField } from '../components/controls';

function ConditionPhoto({ uri, label, onRemove }: { uri: string; label: string; onRemove: () => void }) {
  return <View style={{ width: 96, height: 110 }}><Image source={{ uri }} accessibilityLabel={label} style={{ width: '100%', height: '100%', borderRadius: 8 }} /><Pressable accessibilityRole="button" accessibilityLabel={'Bỏ ' + label.toLocaleLowerCase('vi-VN')} onPress={onRemove} style={{ position: 'absolute', top: 0, right: 0, width: 44, height: 44, padding: 4, alignItems: 'flex-end' }}><View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}><Ionicons accessible={false} aria-hidden name="close" size={22} color={colors.red} /></View></Pressable></View>;
}

export default function Contribution() {
  const { user } = useSession(); const { id } = useLocalSearchParams<{ id?: string }>();
  const result = useLoad<{ data: Book }>(id && user ? '/books/' + id : null);
  if (!user) { return <AuthNeeded />; }
  if (id && result.error) { return <Screen><Notice text={result.error} retry={() => void result.reload()} /></Screen>; }
  if (id && !result.data) { return <Screen><Loading /></Screen>; }
  return <ContributionForm key={id || 'new'} initial={result.data?.data} />;
}

function ContributionForm({ initial }: { initial?: Book }) {
  const { user } = useSession(); const admin = user?.role === 'admin';
  const students = useLoad<{ data: Student[] }>(admin ? '/admin/students' : null);
  const profile = useLoad<{ data: Profile }>(user?.role === 'student' ? '/profile' : null);
  const [title, setTitle] = useState(initial?.title || ''); const [condition, setCondition] = useState(initial?.condition || 'Tốt'); const [author, setAuthor] = useState(initial?.author || ''); const [publisher, setPublisher] = useState(initial?.publisher || ''); const [year, setYear] = useState(initial?.year ? String(initial.year) : ''); const [isbn, setIsbn] = useState(initial?.isbn || ''); const [description, setDescription] = useState(initial?.description || ''); const [consent, setConsent] = useState(false); const [contributor, setContributor] = useState(initial?.contributor?.id ? String(initial.contributor.id) : '');
  const [photos, setPhotos] = useState<Partial<Record<'cover' | 'copyright', ImagePicker.ImagePickerAsset>>>({});
  const [conditionPhotos, setConditionPhotos] = useState<ImagePicker.ImagePickerAsset[]>([]); const [removed, setRemoved] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState(''); const [step, setStep] = useState(1); const [more, setMore] = useState(false); const [chooseCondition, setChooseCondition] = useState(false); const [submitted, setSubmitted] = useState(false);
  const conditionGroup = useId();
  const existing = (initial?.condition_photos || []).filter(photo => !removed.includes(photo.id));
  async function pick(kind: 'cover' | 'copyright' | 'condition', camera: boolean) {
    setPhotoError(''); setChooseCondition(false);
    try {
      const remaining = 10 - existing.length - conditionPhotos.length;
      if (kind === 'condition' && remaining <= 0) { throw new Error('Tối đa 10 ảnh tình trạng. Bỏ bớt ảnh trước khi thêm.'); }
      if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) { throw new Error('Chưa có quyền camera. Cho phép trong cài đặt Expo Go hoặc dùng Chọn ảnh.'); }
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.75, ...(!camera && kind === 'condition' ? { allowsMultipleSelection: true, selectionLimit: remaining } : {}) };
      const result = camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled) { return; }
      if (result.assets.some(asset => asset.fileSize && asset.fileSize > 5 * 1024 * 1024)) { throw new Error('Mỗi ảnh tối đa 5 MB. Chọn ảnh nhỏ hơn.'); }
      if (kind === 'condition') {
        if (result.assets.length > remaining) { throw new Error('Tối đa 10 ảnh tình trạng.'); }
        setConditionPhotos(current => [...current, ...result.assets]);
      } else { setPhotos(current => ({ ...current, [kind]: result.assets[0] })); }
    } catch (e) { setPhotoError((e as Error).message); }
  }
  async function submit() {
    if (!title.trim()) { throw new Error('Vui lòng nhập tên sách.'); }
    if (!admin && !consent) { throw new Error('Vui lòng xác nhận quyền đóng góp và thông tin đã khai.'); }
    const form = new FormData();
    Object.entries({ title: title.trim(), condition, author, publisher, year, isbn, description, consent: '1', ...(admin ? { contributor_id: contributor } : {}) }).forEach(([key, value]) => form.append(key, value));
    for (const kind of ['cover', 'copyright'] as const) { if (photos[kind]) { await addPhoto(form, kind, photos[kind]!); } }
    for (const asset of conditionPhotos) { await addPhoto(form, 'condition_photos[]', asset); }
    for (const id of removed) { form.append('remove_condition_photos[]', id); }
    const result = await api<{ data: { id: number } }>((admin ? '/admin/books' : '/contributions') + (initial ? '/' + initial.id : ''), 'POST', form);
    if (admin) { router.replace('/book/' + result.data.id); } else { setSubmitted(true); }
  }
  if (!user) { return <AuthNeeded />; }
  if (submitted) { return <Screen footer={<><Button title="Về trang chủ" onPress={() => router.replace('/')} /><Button title="Xem sách tôi đóng góp" secondary onPress={() => router.replace({ pathname: '/profile', params: { tab: 'contributions' } })} /></>}><View style={{ alignItems: 'center', gap: 16, paddingVertical: 32 }}><Ionicons accessible={false} aria-hidden name="checkmark-circle" color={colors.teal} size={64} /><Text style={s.title}>Đã gửi kiểm duyệt.</Text><Text style={s.muted}>Point được cộng sau khi sách được tiếp nhận và dán QR.</Text></View><Card><Text style={s.heading}>{title}</Text><Text style={s.badge}>Chờ duyệt</Text></Card></Screen>; }
  return <Screen key={step} footer={step === 1 ? <Action title="Tiếp theo" run={async () => { if (!admin && ((!photos.cover && !initial?.images.cover) || (!photos.copyright && !initial?.images.copyright))) { throw new Error('Cần ảnh bìa và trang xuất bản / bản quyền.'); } setStep(2); }} /> : <><Action title={admin ? 'Lưu hồ sơ sách' : 'Gửi kiểm duyệt'} confirm={admin ? 'Lưu thông tin và ảnh sách? Hồ sơ chưa tự duyệt hoặc cộng point.' : undefined} run={submit} /><Button title="Quay lại ảnh sách" secondary onPress={() => setStep(1)} /></>}>
    <Stack.Screen options={{ title: admin ? initial ? 'Sửa hồ sơ sách' : 'Thêm hồ sơ sách' : initial ? 'Sửa đóng góp' : 'Đóng góp sách' }} />
    {step === 1 ? <><Text style={s.muted}>{admin ? 'Ảnh giúp đối chiếu sách tại quầy. Lưu hồ sơ không tự duyệt hoặc cộng point.' : 'Gửi thông tin sách để Admin kiểm duyệt. Point chỉ được cộng sau khi sách được tiếp nhận và dán QR.'}</Text><Text style={s.heading}>1 · Ảnh sách</Text>
      {(['cover', 'copyright'] as const).map(kind => <View key={kind} style={{ gap: 10, marginBottom: 12 }}><Text style={s.text}>{kind === 'cover' ? 'Ảnh bìa' : 'Trang thông tin xuất bản / bản quyền'}{!admin && <Text style={{ color: colors.red }}>*</Text>}</Text>{kind === 'copyright' && <Text style={s.muted}>Trang có ISBN, nhà xuất bản, năm in (thường ở mặt sau trang tên sách).</Text>}<View style={{ borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#98A2B3', borderRadius: 12, backgroundColor: '#FFFFFF', padding: 14, gap: 14 }}>
        {photos[kind]?.uri || initial?.images[kind] ? <Image accessibilityLabel={kind === 'cover' ? 'Ảnh bìa' : 'Ảnh trang xuất bản'} source={{ uri: photos[kind]?.uri || initial?.images[kind] || '' }} resizeMode="contain" style={{ width: '100%', height: 190 }} /> : <View style={{ alignItems: 'center', gap: 10, paddingVertical: 16 }}><Ionicons accessible={false} aria-hidden name="camera-outline" size={36} color={colors.muted} /><Text style={s.muted}>Chụp rõ nét, đủ sáng, không chói</Text></View>}
        <View style={s.row}><View style={{ flex: 1 }}><Button title="Chụp ảnh" onPress={() => void pick(kind, true)} /></View><View style={{ flex: 1 }}><Button title="Chọn ảnh" secondary onPress={() => void pick(kind, false)} /></View></View>
      </View></View>)}
    </> : <>
      <Text style={s.text}>Ảnh tình trạng <Text style={s.muted}>(không bắt buộc)</Text></Text><Text style={s.muted}>Chụp chỗ rách, ghi chú hoặc hư hỏng để người nhận đánh giá trước khi tới.</Text>
      {(existing.length > 0 || conditionPhotos.length > 0) && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{existing.map((photo, index) => <ConditionPhoto key={photo.id} uri={photo.url} label={'Ảnh tình trạng đã lưu ' + (index + 1)} onRemove={() => setRemoved(current => [...current, photo.id])} />)}{conditionPhotos.map((photo, index) => <ConditionPhoto key={photo.uri + index} uri={photo.uri} label={'Ảnh tình trạng mới ' + (index + 1)} onRemove={() => setConditionPhotos(current => current.filter((_, i) => i !== index))} />)}</View>}
      <Button title="Thêm ảnh tình trạng" secondary onPress={() => setChooseCondition(true)} />{removed.length > 0 && <Button title="Hoàn tác bỏ ảnh đã lưu" secondary onPress={() => setRemoved([])} />}
      <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 8 }} /><Text style={s.heading}>2 · Thông tin sách</Text><Field label="Tên sách *" value={title} onChangeText={setTitle} placeholder="Nhập tên sách" /><Text style={s.text}>Tình trạng *</Text><View accessibilityRole="radiogroup" accessibilityLabel="Tình trạng sách" style={{ flexDirection: 'row', gap: 8 }}>{['Tốt', 'Có ghi chú', 'Có hư hỏng'].map(value => Platform.OS === 'web' ? <label key={value} style={{ position: 'relative', flex: 1, minWidth: 0, minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', border: `1px solid ${value === condition ? colors.teal : '#D1D5DB'}`, borderRadius: 12, padding: '12px 6px', background: value === condition ? '#E6F4F1' : '#FFFFFF', color: value === condition ? colors.teal : colors.ink, fontFamily: 'system-ui, sans-serif', fontSize: 14, lineHeight: '23px', textAlign: 'center', cursor: 'pointer' }}><input type="radio" name={conditionGroup} checked={value === condition} onChange={() => setCondition(value)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', appearance: 'none', margin: 0, borderRadius: 12, cursor: 'pointer', outlineOffset: 2 }} />{value}</label> : <Pressable key={value} accessibilityRole="radio" aria-checked={value === condition} onPress={() => setCondition(value)} style={[s.input, { flex: 1, paddingHorizontal: 6, justifyContent: 'center', alignItems: 'center', borderColor: value === condition ? colors.teal : '#D1D5DB', backgroundColor: value === condition ? '#E6F4F1' : '#FFFFFF' }]}><Text style={{ ...s.text, fontSize: 14, color: value === condition ? colors.teal : colors.ink }}>{value}</Text></Pressable>)}</View>
      {condition !== 'Tốt' && <Field label="Mô tả hư hỏng / ghi chú" value={description} onChangeText={setDescription} multiline />}
      <Button title={more ? 'Thu gọn thông tin thêm' : 'Thông tin thêm (không bắt buộc)'} secondary icon={more ? 'chevron-up' : 'chevron-down'} onPress={() => setMore(!more)} />{more ? <><Field label="Tác giả" value={author} onChangeText={setAuthor} /><Field label="Nhà xuất bản" value={publisher} onChangeText={setPublisher} /><View style={s.row}><View style={{ flex: 1 }}><Field label="Năm / ấn bản" keyboardType="number-pad" value={year} onChangeText={setYear} maxLength={4} /></View><View style={{ flex: 1 }}><Field label="ISBN" value={isbn} onChangeText={setIsbn} /></View></View></> : <Text style={s.muted}>Tác giả, nhà xuất bản, năm/ấn bản, ISBN. Để trống nếu không có, trang chi tiết sẽ hiện “Chưa rõ”.</Text>}
      <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 8 }} /><Text style={s.heading}>3 · Xác nhận</Text>
      {admin ? <>{initial?.applied_at ? <View style={{ gap: 6 }}><Text style={s.text}>Người đóng góp</Text><Text style={[s.input, { backgroundColor: colors.bg }]}>{initial.contributor?.name || 'Không gắn người đóng góp'}</Text><Text style={s.muted}>Đã tiếp nhận: giữ nguyên người đóng góp.</Text></View> : <SelectField label="Người đóng góp" values={[["", "Không gắn người đóng góp"], ...(students.data?.data || []).map(u => [String(u.id), u.name + ' · ' + u.student_code] as [string, string])]} value={contributor} onChange={setContributor} />}{!!students.error && <Notice text={students.error} retry={() => void students.reload()} />}</> : <><Card><Text style={s.text}>{user.name}{profile.data?.data.student_code ? ' · MSSV ' + profile.data.data.student_code : ''}</Text><Text style={s.muted}>Lấy từ tài khoản, không cần nhập lại</Text></Card><Checkbox checked={consent} onChange={setConsent} label="Tôi xác nhận có quyền đóng góp cuốn sách này và thông tin đã khai là đúng." /></>}
    </>}
    {!!photoError && <Notice text={photoError} />}
    <Sheet visible={chooseCondition} title="Thêm ảnh tình trạng" onClose={() => setChooseCondition(false)} bottom><Button title="Chụp ảnh" icon="camera-outline" onPress={() => void pick('condition', true)} /><Button title="Chọn nhiều ảnh" icon="images-outline" secondary onPress={() => void pick('condition', false)} /><Text style={s.muted}>Tối đa 10 ảnh · mỗi ảnh tối đa 5 MB</Text></Sheet>
  </Screen>;
}
