import { useId, useState } from 'react';
import { Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Action, Button, Sheet, colors, s } from './ui';
import { router } from 'expo-router';
import { useSession } from '../lib/session';

export function AccountMenu({ menu = false }: { menu?: boolean }) {
  const { user, logout } = useSession(); const [open, setOpen] = useState(false); const [confirmLogout, setConfirmLogout] = useState(false);
  const initials = user?.role === 'admin' ? 'AD' : user?.name.trim().split(/\s+/).slice(-2).map(v => v[0]).join('').toUpperCase();
  return <><Pressable accessibilityRole="button" accessibilityLabel={menu ? 'Mở menu' : 'Tài khoản'} onPress={() => { setConfirmLogout(false); setOpen(true); }} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: menu ? 'transparent' : colors.teal, alignItems: 'center', justifyContent: 'center' }}>{menu ? <Ionicons accessible={false} aria-hidden name="menu-outline" size={27} color={colors.ink} /> : <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '700' }}>{initials}</Text>}</Pressable><Sheet visible={open} title={confirmLogout ? 'Đăng xuất' : 'Tài khoản'} onClose={() => setOpen(false)}>{confirmLogout ? <><Text style={s.text}>Đăng xuất khỏi tài khoản hiện tại?</Text><Action title="Xác nhận đăng xuất" run={logout} /><Button title="Hủy" secondary onPress={() => setConfirmLogout(false)} /></> : <><Text style={s.heading}>{user?.name}</Text><Text style={s.muted}>{user?.email}</Text>{user?.role === 'admin' && [['Duyệt sách', '/review'], ['Lịch nhận', '/reservations'], ['Sinh viên', '/students'], ['Hub', '/hubs']].map(([label, href]) => <Button key={href} title={label} secondary onPress={() => { setOpen(false); router.navigate(href); }} />)}<Button title="Đăng xuất" secondary onPress={() => setConfirmLogout(true)} /></>}</Sheet></>;
}

export function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  if (Platform.OS === 'web') {
    return <label style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 44, fontFamily: 'system-ui, sans-serif', fontSize: 15, lineHeight: '23px', color: colors.ink, cursor: 'pointer' }}><input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} style={{ width: 22, height: 22, accentColor: colors.teal, flexShrink: 0 }} /><span>{label}</span></label>;
  }
  return <Pressable accessibilityRole="checkbox" aria-checked={checked} accessibilityLabel={label} onPress={() => onChange(!checked)} style={[s.row, { minHeight: 44, alignItems: 'flex-start', paddingVertical: 8 }]}><View style={{ width: 23, height: 23, borderRadius: 5, borderWidth: 1.5, borderColor: checked ? colors.teal : '#98A2B3', backgroundColor: checked ? colors.teal : '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>{checked && <Ionicons accessible={false} aria-hidden name="checkmark" color="#FFFFFF" size={18} />}</View><Text style={[s.text, { flex: 1 }]}>{label}</Text></Pressable>;
}

export function SearchField({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return <View style={[s.row, s.input, { paddingVertical: 0, gap: 8 }]}><Ionicons accessible={false} aria-hidden name="search-outline" color={colors.muted} size={21} /><TextInput accessibilityLabel={placeholder} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={colors.muted} style={{ flex: 1, minWidth: 0, minHeight: 48, color: colors.ink, fontSize: 16 }} />{!!value && <Pressable accessibilityRole="button" accessibilityLabel="Xóa tìm kiếm" onPress={() => onChange('')} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Ionicons accessible={false} aria-hidden name="close" color={colors.muted} size={18} /></Pressable>}</View>;
}

export function SelectField({ label, value, values, onChange, compact = false, inline = false }: { label: string; value: string; values: [string, string][]; onChange: (value: string) => void; compact?: boolean; inline?: boolean }) {
  const [open, setOpen] = useState(false);
  const name = useId();
  const selected = values.find(([id]) => id === value)?.[1] || label;
  const choices = values.map(([id, text]) => Platform.OS === 'web' ? <label key={id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 48, boxSizing: 'border-box', paddingBlock: 8, borderBottom: `1px solid ${colors.line}`, color: colors.ink, fontFamily: 'system-ui, sans-serif', fontSize: 15, lineHeight: '23px', cursor: 'pointer' }}><span>{text}</span><input type="radio" name={name} checked={value === id} onClick={() => setOpen(false)} onChange={() => { onChange(id); setOpen(false); }} style={{ accentColor: colors.teal, width: 22, height: 22, flexShrink: 0, margin: 0, outlineOffset: 2 }} /></label> : <Pressable key={id} accessibilityRole="radio" aria-checked={value === id} onPress={() => { onChange(id); setOpen(false); }} style={[s.between, { minHeight: 48, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.line }]}><Text style={[s.text, { flex: 1 }]}>{text}</Text>{value === id && <Ionicons accessible={false} aria-hidden name="checkmark" size={22} color={colors.teal} />}</Pressable>);
  return <View style={{ gap: 6 }}>{!compact && <Text style={s.text}>{label}</Text>}<Pressable accessibilityRole="button" accessibilityLabel={label} aria-expanded={open} onPress={() => setOpen(!open)} style={[s.input, s.between, compact && { borderRadius: 24, minHeight: 44 }]}><Text style={[s.text, { flex: 1 }]}>{selected}</Text><Ionicons accessible={false} aria-hidden name="chevron-down" size={18} color={colors.muted} /></Pressable>{inline ? open && <View accessibilityRole="radiogroup" accessibilityLabel={label} style={s.card}>{choices}</View> : <Sheet visible={open} title={label} onClose={() => setOpen(false)} bottom><View accessibilityRole="radiogroup" accessibilityLabel={label}>{choices}</View></Sheet>}</View>;
}
