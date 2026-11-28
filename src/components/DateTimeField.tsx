import { Text, View } from 'react-native';
import { colors, s } from './ui';
import { pickerValue } from '../lib/time';

export type DateTimeFieldProps = { label: string; value: string; onChange: (value: string) => void; mode: 'date' | 'time'; minimumDate?: Date };
export default function DateTimeField({ label, value, onChange, mode, minimumDate }: DateTimeFieldProps) {
  return <View style={{ gap: 6 }}><Text style={s.text}>{label}</Text><input aria-label={label} type={mode} value={value} min={mode === 'date' && minimumDate ? pickerValue(minimumDate, 'date') : undefined} onChange={e => onChange(e.target.value)} style={{ width: '100%', minWidth: 0, minHeight: 48, border: '1px solid #CDD3DC', borderRadius: 12, background: '#FFFFFF', color: colors.ink, padding: 12, fontFamily: 'system-ui, sans-serif', fontSize: 16, boxSizing: 'border-box' }} /></View>;
}
