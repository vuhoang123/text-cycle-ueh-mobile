import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import type { User } from '../lib/types';
import { Action, Button, Field, colors, s } from '../components/ui';

const auth = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#0F5447' },
  content: { flexGrow: 1, backgroundColor: '#FCFCF4' },
  brand: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#0F5447', padding: 20, gap: 8 },
  logo: { width: 280, maxWidth: '100%', height: 80 },
  illustration: { width: 240, height: 137 },
  form: { flexGrow: 1, justifyContent: 'center', padding: 24, paddingBottom: 104, overflow: 'hidden' },
  inner: { width: '100%', maxWidth: 524, alignSelf: 'center', gap: 22 },
  role: { color: '#0F5046', fontSize: 11, fontWeight: '700', letterSpacing: 2.5 },
  rule: { width: 56, height: 1, backgroundColor: '#0E6355' },
  title: { color: '#174D4F', fontSize: 32, fontWeight: '700', lineHeight: 40, letterSpacing: -0.8 },
  lead: { color: '#32575A', fontSize: 15, lineHeight: 23, marginTop: 10 },
  input: { minHeight: 56, borderRadius: 14, borderColor: '#C5CECA', backgroundColor: '#FFFFFF80', color: '#174D4F', fontSize: 16 },
  submit: { minHeight: 54, borderRadius: 14, backgroundColor: '#0E6355', borderColor: '#0E6355' },
  passwordToggle: { position: 'absolute', top: 4, right: 4, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#B9CDC3' },
  security: { flex: 1, fontSize: 12, lineHeight: 19, color: '#32575A' },
});

function OtpInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const input = useRef<ComponentRef<typeof TextInput>>(null); const [focused, setFocused] = useState(false);
  return <View style={{ gap: 10 }}><Text style={s.text}>Mã OTP</Text><Pressable onPress={() => input.current?.focus()} style={{ position: 'relative' }}>
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', gap: 8 }}>{Array.from({ length: 6 }, (_, i) => <View key={i} style={{ flex: 1, height: 56, borderRadius: 12, borderWidth: focused && i === Math.min(value.length, 5) ? 2 : 1, borderColor: focused && i === Math.min(value.length, 5) ? colors.teal : '#D1D5DB', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' }}><Text style={{ color: colors.ink, fontSize: 24, fontWeight: '600' }}>{value[i] || ''}</Text></View>)}</View>
    <TextInput ref={input} accessibilityLabel="Mã OTP 6 chữ số" value={value} onChangeText={text => onChange(text.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" maxLength={6} autoFocus caretHidden selection={{ start: value.length, end: value.length }} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={[StyleSheet.absoluteFill, { color: 'transparent', backgroundColor: 'transparent', fontSize: 1, borderWidth: 0, padding: 0 }, Platform.OS === 'web' && { outlineWidth: 0, outlineStyle: 'solid' }]} />
  </Pressable></View>;
}

export default function Login() {
  const { login } = useSession();
  const wide = useWindowDimensions().width >= 900;
  const [phase, setPhase] = useState<'email' | 'admin' | 'student'>('email');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [code, setCode] = useState(''); const [challenge, setChallenge] = useState(''); const [otpMessage, setOtpMessage] = useState(''); const [sentAt, setSentAt] = useState(0); const [showPassword, setShowPassword] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  useEffect(() => {
    if (phase !== 'student') { return; }
    const update = () => setResendIn(Math.max(0, Math.ceil((sentAt + 60000 - Date.now()) / 1000)));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [phase, sentAt]);
  function changeEmail() { setPhase('email'); setPassword(''); setCode(''); setChallenge(''); setOtpMessage(''); setShowPassword(false); }
  async function submit() {
    if (phase === 'email') {
      const response = await api<{ data: { role: 'admin' | 'student' }; challenge?: string; message?: string }>('/auth/identify', 'POST', { email: email.trim() });
      if (!['admin', 'student'].includes(response.data.role)) { throw new Error('Tài khoản chưa có quyền đăng nhập.'); }
      if (response.data.role === 'student' && !response.challenge) { throw new Error('Chưa tạo được yêu cầu OTP. Vui lòng thử lại.'); }
      setPhase(response.data.role); setChallenge(response.challenge || ''); setOtpMessage(response.message || ''); setSentAt(Date.now());
      return;
    }
    if (phase === 'student' && code.length !== 6) { throw new Error('Nhập đủ 6 chữ số OTP.'); }
    const response = await api<{ data: { token: string; user: User } }>(phase === 'admin' ? '/auth/admin-login' : '/auth/verify', 'POST', { email: email.trim(), password, code, challenge });
    await login(response.data);
  }
  return <SafeAreaView edges={['top', 'left', 'right']} style={auth.page}><StatusBar style="light" /><KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[auth.content, wide && { flexDirection: 'row' }]}>
    <View style={[auth.brand, wide && { width: '50%', padding: 0 }]}>{wide ? <Image source={require('../../assets/login-brand.jpg')} accessibilityLabel="Smart Text-Cycle. Sách cũ trao tay, tri thức tiếp nối. Mỗi cuốn sách. Một hành trình mới." style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} resizeMode="contain" /> : <><Image source={require('../../assets/brand-logo.png')} accessibilityLabel="Smart Text-Cycle — Sách cũ trao tay, tri thức tiếp nối." style={auth.logo} resizeMode="contain" />{phase === 'email' && <Image source={require('../../assets/book-cycle.jpg')} accessible={false} style={auth.illustration} resizeMode="contain" />}</>}</View>
    <View style={[auth.form, wide && { width: '50%', paddingHorizontal: 48 }]}><Image source={require('../../assets/login-waves.jpg')} accessible={false} style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: 84 }} resizeMode="stretch" /><View style={auth.inner}>
    <View><View style={s.row}><Text style={auth.role}>{phase === 'admin' ? 'QUẢN TRỊ VIÊN' : phase === 'student' ? 'XÁC THỰC SINH VIÊN' : 'SMART TEXT-CYCLE'}</Text><View style={auth.rule} /></View><Text accessibilityRole="header" style={[auth.title, { marginTop: 16 }]}>{phase === 'student' ? 'Xác thực OTP' : 'Chào mừng trở lại.'}</Text><Text style={auth.lead}>{phase === 'email' ? 'Nhập email của bạn để tiếp tục đăng nhập.' : phase === 'admin' ? 'Đăng nhập bằng mật khẩu Admin được cấp quyền.' : 'Nhập mã xác thực dành cho email của bạn.'}</Text></View>
    <Field label={phase === 'admin' ? 'Email Admin' : 'Email'} icon="mail-outline" autoFocus={phase === 'email'} autoCapitalize="none" autoComplete="email" keyboardType="email-address" editable={phase === 'email'} value={email} onChangeText={setEmail} placeholder="ten@st.ueh.edu.vn" style={auth.input} />
    {phase === 'admin' ? <Field label="Mật khẩu" icon="lock-closed-outline" secureTextEntry={!showPassword} autoFocus autoComplete="current-password" value={password} onChangeText={setPassword} placeholder="Nhập mật khẩu" style={auth.input} trailing={<Pressable accessibilityRole="button" accessibilityLabel={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} aria-pressed={showPassword} onPress={() => setShowPassword(!showPassword)} style={auth.passwordToggle}><Ionicons accessible={false} aria-hidden name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={22} color={colors.muted} /></Pressable>} /> : phase === 'student' ? <><OtpInput value={code} onChange={setCode} /><Text style={s.muted}>{otpMessage} Mã có hiệu lực 5 phút.</Text></> : null}
    <Action key={phase} title="Đăng nhập" endIcon="arrow-forward" buttonStyle={auth.submit} run={submit} disabled={phase === 'email' ? !email.trim() : phase === 'admin' ? !password : code.length !== 6} />
    {phase === 'student' && <Action title={resendIn ? `Gửi lại mã sau ${resendIn}s` : 'Gửi lại mã OTP'} secondary disabled={resendIn > 0} run={async () => { if (Date.now() - sentAt < 60000) { throw new Error('Đợi đủ 60 giây trước khi gửi lại mã.'); } const response = await api<{ challenge: string; message: string }>('/auth/otp', 'POST', { email: email.trim() }); setChallenge(response.challenge); setOtpMessage(response.message); setCode(''); setSentAt(Date.now()); }} />}
    {phase !== 'email' && <Button title="Đổi email" secondary onPress={changeEmail} />}
    <View style={auth.divider} accessible={false}><View style={auth.dividerLine} /><Image source={require('../../assets/brand-leaf.png')} style={{ width: 22, height: 26 }} /><View style={auth.dividerLine} /></View><View style={[s.row, { alignItems: 'flex-start' }]}><Ionicons accessible={false} aria-hidden name="diamond-outline" size={18} color="#0E6355" /><Text style={auth.security}>{phase === 'admin' ? 'Chỉ tài khoản Admin đăng nhập mới được truy cập.' : 'Tài khoản được cấp quyền mới có thể đăng nhập.'}</Text></View>
    </View></View></ScrollView></KeyboardAvoidingView></SafeAreaView>;
}
