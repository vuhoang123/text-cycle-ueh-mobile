import assert from 'node:assert/strict';
import { bookingTimes, dateText, pickerValue } from '../src/lib/time.ts';
const year = new Date().getFullYear() + 1;
assert.equal(bookingTimes(`${year}-02-20`, '09:00', '10:00').starts_at, `${year}-02-20T09:00:00+07:00`);
assert.throws(() => bookingTimes(`${year}-02-30`, '09:00', '10:00'));
assert.throws(() => bookingTimes(`${year}-02-20`, '24:00', '25:00'));
assert.throws(() => bookingTimes(`${year}-02-20`, '11:00', '10:00'));
assert.throws(() => bookingTimes('2020-01-01', '09:00', '10:00'));
assert.match(dateText('2026-11-27 03:00:00'), /10:00/);
console.log('Booking validation and Vietnam time checks passed.');

assert.equal(pickerValue(new Date('2026-11-27T18:30:00Z'), 'date'), '2026-11-28');
assert.equal(pickerValue(new Date('2026-11-27T18:30:00Z'), 'time'), '01:30');
