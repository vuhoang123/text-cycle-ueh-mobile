import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { Button, colors, s } from './ui';
import { pickerValue } from '../lib/time';
import type { DateTimeFieldProps } from './DateTimeField';

export default function DateTimeField({ label, value, onChange, mode, minimumDate }: DateTimeFieldProps) {
  const [open, setOpen] = useState(false);
  const day = mode === 'date' && value ? value : pickerValue(new Date(), 'date');
  const date = new Date(`${day}T${mode === 'time' && value ? value : '12:00'}:00+07:00`);
  const current = Number.isFinite(date.getTime()) ? date : new Date();
  function show() {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({ value: current, mode, is24Hour: true, minimumDate: mode === 'date' ? minimumDate : undefined, timeZoneName: 'Asia/Ho_Chi_Minh', onValueChange: (_, selected) => onChange(pickerValue(selected, mode)) });
    } else { setOpen(true); }
  }
  return <View style={{ gap: 6 }}><Text style={s.text}>{label}</Text><Pressable accessibilityRole="button" accessibilityLabel={label} aria-expanded={open} onPress={show} style={[s.input, s.between]}><Text style={s.text}>{value ? mode === 'date' ? value.split('-').reverse().join('/') : value : mode === 'date' ? 'Chọn ngày' : 'Chọn giờ'}</Text><Ionicons accessible={false} aria-hidden name={mode === 'date' ? 'calendar-outline' : 'time-outline'} color={colors.muted} size={20} /></Pressable>{open && <View><DateTimePicker value={current} mode={mode} display="spinner" locale="vi-VN" timeZoneName="Asia/Ho_Chi_Minh" minimumDate={mode === 'date' ? minimumDate : undefined} onValueChange={(_, selected) => onChange(pickerValue(selected, mode))} /><Button title="Xong" onPress={() => { if (!value) { onChange(pickerValue(current, mode)); } setOpen(false); }} /></View>}</View>;
}
