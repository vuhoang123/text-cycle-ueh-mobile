import { useState } from 'react';
import { Keyboard, Platform, Pressable, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { Button, Sheet, colors, s } from './ui';
import { pickerValue } from '../lib/time';
import type { DateTimeFieldProps } from './DateTimeField';

export default function DateTimeField({ label, value, onChange, mode, minimumDate }: DateTimeFieldProps) {
  const [open, setOpen] = useState(false);
  const day = mode === 'date' && value ? value : pickerValue(new Date(), 'date');
  const date = new Date(`${day}T${mode === 'time' && value ? value : '12:00'}:00+07:00`);
  const current = Number.isFinite(date.getTime()) ? date : new Date();
  const [draft, setDraft] = useState(current);
  const displayValue = value ? mode === 'date' ? value.split('-').reverse().join('/') : value : mode === 'date' ? 'Chọn ngày' : 'Chọn giờ';
  function show() {
    Keyboard.dismiss();
    setOpen(true);
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({ value: current, mode, is24Hour: true, minimumDate: mode === 'date' ? minimumDate : undefined, timeZoneName: 'Asia/Ho_Chi_Minh', positiveButton: { label: 'Xong' }, negativeButton: { label: 'Hủy' }, onValueChange: (_, selected) => { onChange(pickerValue(selected, mode)); setOpen(false); }, onDismiss: () => setOpen(false) });
    } else { setDraft(current); }
  }
  return <View style={{ gap: 6, minWidth: 0 }}><Text style={s.text}>{label}</Text><Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityValue={{ text: displayValue }} aria-expanded={open} disabled={open} onPress={show} style={[s.input, s.between]}><Text style={[s.text, { flexShrink: 1 }]}>{displayValue}</Text><Ionicons accessible={false} aria-hidden name={mode === 'date' ? 'calendar-outline' : 'time-outline'} color={colors.muted} size={20} style={{ flexShrink: 0 }} /></Pressable>
    {Platform.OS === 'ios' && <Sheet visible={open} title={label} onClose={() => setOpen(false)} bottom>
      <DateTimePicker value={draft} mode={mode} display="spinner" locale="vi-VN" themeVariant="light" textColor={colors.ink} timeZoneName="Asia/Ho_Chi_Minh" style={{ width: '100%', height: 216 }} minimumDate={mode === 'date' ? minimumDate : undefined} onValueChange={(_, selected) => setDraft(selected)} />
      <View style={s.row}><View style={{ flex: 1 }}><Button title="Hủy" secondary onPress={() => setOpen(false)} /></View><View style={{ flex: 1 }}><Button title="Xong" onPress={() => { onChange(pickerValue(draft, mode)); setOpen(false); }} /></View></View>
    </Sheet>}
  </View>;
}
