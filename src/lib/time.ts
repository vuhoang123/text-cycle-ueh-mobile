export function pickerValue(date: Date, mode: 'date' | 'time'): string {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date).map(part => [part.type, part.value]));
  return mode === 'date' ? `${parts.year}-${parts.month}-${parts.day}` : `${parts.hour}:${parts.minute}`;
}

export function bookingTimes(day: string, from: string, to: string): { starts_at: string; ends_at: string } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(from) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(to)) {
    throw new Error('Nhập ngày YYYY-MM-DD và giờ HH:mm hợp lệ.');
  }
  const starts_at = `${day}T${from}:00+07:00`;
  const ends_at = `${day}T${to}:00+07:00`;
  const start = new Date(starts_at);
  const end = new Date(ends_at);
  if (!Number.isFinite(start.getTime()) || new Date(start.getTime() + 7 * 3600000).toISOString().slice(0, 10) !== day) {
    throw new Error('Ngày nhận không hợp lệ.');
  }
  if (start.getTime() <= Date.now() || end <= start) { throw new Error('Chọn giờ nhận trong tương lai; giờ kết thúc phải sau giờ bắt đầu.'); }
  return { starts_at, ends_at };
}

export function dateText(value: string): string {
  const iso = /(?:Z|[+-]\d\d:\d\d)$/.test(value) ? value : value.replace(' ', 'T') + 'Z';
  return new Date(iso).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
}

export const bookStatus: Record<string, string> = { PENDING: 'Chờ duyệt', REJECTED: 'Cần bổ sung', APPROVED_AWAITING_QR: 'Chờ dán QR', ACTIVE: 'Đang lưu thông', ARCHIVED: 'Ngừng lưu thông', COMPLETED: 'Đã nhận', CANCELLED: 'Đã hủy', EXPIRED: 'Hết hạn' };
