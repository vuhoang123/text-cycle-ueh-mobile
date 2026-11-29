import assert from 'node:assert/strict';
import { bookingTimes, dateText, pickerValue, validateDailyHours } from '../src/lib/time.ts';
const year = new Date().getFullYear() + 1;
assert.equal(bookingTimes(`${year}-02-20`, '09:00', '10:00').starts_at, `${year}-02-20T09:00:00+07:00`);
assert.throws(() => bookingTimes(`${year}-02-30`, '09:00', '10:00'));
assert.throws(() => bookingTimes(`${year}-02-20`, '24:00', '25:00'));
assert.throws(() => bookingTimes(`${year}-02-20`, '11:00', '10:00'));
assert.throws(() => bookingTimes('2020-01-01', '09:00', '10:00'));
assert.match(dateText('2026-11-27 03:00:00'), /10:00/);

assert.equal(pickerValue(new Date('2026-11-27T18:30:00Z'), 'date'), '2026-11-28');
assert.equal(pickerValue(new Date('2026-11-27T18:30:00Z'), 'time'), '01:30');
assert.doesNotThrow(() => validateDailyHours('09:00', '17:00'));
for (const [from, to] of [['17:00', '09:00'], ['09:00', '09:00'], ['24:00', '25:00'], ['', '17:00']]) {
  assert.throws(() => validateDailyHours(from, to));
}
const hours = { opens_at: '09:30', closes_at: '17:00' };
for (const day of [`${year}-02-20`, `${year}-02-21`]) {
  assert.doesNotThrow(() => bookingTimes(day, '09:30', '17:00', hours));
  assert.throws(() => bookingTimes(day, '09:29', '10:00', hours));
  assert.throws(() => bookingTimes(day, '16:00', '17:01', hours));
  assert.throws(() => bookingTimes(day, '09:30', '17:00', { opens_at: null, closes_at: null }));
}
console.log('Booking validation, daily handover hours and Vietnam time checks passed.');
