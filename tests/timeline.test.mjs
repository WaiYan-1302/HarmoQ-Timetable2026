import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {canUseAutomaticScheduleMarker, findScheduledRowId, projectSequentialTimes, shouldKeepProjectedPastRow} from '../src/timeline.js';

const rows = [
  {id: 'A', start: '09:00', end: '09:05', band: 'A'},
  {id: 'B', start: '09:15', end: '09:25', band: 'B'},
  {id: 'C', start: '09:40', end: '09:45', band: 'C'},
  {id: 'break', start: '10:00', end: '10:07', band: '休憩', type: 'break'},
  {id: 'D', start: '10:15', end: '10:25', band: 'D'},
  {id: 'E', start: '10:40', end: '10:45', band: 'E'},
  {id: 'F', start: '11:00', end: '11:10', band: 'F'}
];

test('selecting C creates a continuous C, break, D, E, F sequence', () => {
  const projection = projectSequentialTimes(rows, 'C', 12 * 60 + 3);
  const expected = {
    C: [723, 728],
    break: [728, 735],
    D: [735, 745],
    E: [745, 750],
    F: [750, 760]
  };
  for (const [id, [start, end]] of Object.entries(expected)) {
    assert.deepEqual(projection.times.get(id), {start, end});
  }
});

test('the selected row and all following rows touch and keep source durations', () => {
  const projection = projectSequentialTimes(rows, 'C', 12 * 60 + 3);
  for (let index = projection.currentIndex + 1; index < projection.ordered.length; index += 1) {
    const previous = projection.times.get(projection.ordered[index - 1].id);
    const current = projection.times.get(projection.ordered[index].id);
    assert.equal(previous.end, current.start);
  }
  for (const row of rows.slice(projection.currentIndex)) {
    const projected = projection.times.get(row.id);
    const [startHours, startMinutes] = row.start.split(':').map(Number);
    const [endHours, endMinutes] = row.end.split(':').map(Number);
    assert.equal(projected.end - projected.start,
      endHours * 60 + endMinutes - startHours * 60 - startMinutes);
  }
});

test('rows before the selected current band keep their published times', () => {
  const projection = projectSequentialTimes(rows, 'C', 12 * 60 + 3);
  assert.equal(projection.times.has('A'), false);
  assert.equal(projection.times.has('B'), false);
});

test('minute-precision anchors are preserved', () => {
  const projection = projectSequentialTimes(rows, 'C', 12 * 60 + 1);
  assert.equal(projection.times.get('C').start, 721);
  assert.equal(projection.times.get('D').start, 733);
});

test('every real Classroom band can anchor a continuous day projection', async () => {
  const schedule = JSON.parse(await readFile(new URL('../data/schedule.json', import.meta.url), 'utf8'));
  for (const day of [1, 2]) {
    const dayRows = schedule.filter(row => row.venue === 'classroom' && row.day === day);
    const bands = dayRows.filter(row => row.type !== 'break');
    assert.ok(dayRows.some(row => row.type === 'break'));
    for (const band of bands) {
      const projection = projectSequentialTimes(dayRows, band.id, 12 * 60 + 3);
      assert.equal(projection.times.get(band.id).start, 723);
      for (let index = projection.currentIndex + 1; index < projection.ordered.length; index += 1) {
        const previous = projection.times.get(projection.ordered[index - 1].id);
        const current = projection.times.get(projection.ordered[index].id);
        assert.equal(previous.end, current.start, `${day}:${band.id} created a gap`);
      }
    }
  }
});

test('completed Classroom rows stay visible only on the projected day', () => {
  assert.equal(shouldKeepProjectedPastRow({venue: 'classroom', day: 1}, 1), true);
  assert.equal(shouldKeepProjectedPastRow({venue: 'classroom', day: 2}, 1), false);
  assert.equal(shouldKeepProjectedPastRow({venue: 'street', day: 1}, 1), false);
});

test('automatic Classroom marker follows interval boundaries', () => {
  const schedule = [
    {id: '09:05-band', start: 545, end: 550},
    {id: '09:10-band', start: 550, end: 555}
  ];
  const times = row => ({start: row.start, end: row.end});
  assert.equal(findScheduledRowId(schedule, 545, times), '09:05-band');
  assert.equal(findScheduledRowId(schedule, 549, times), '09:05-band');
  assert.equal(findScheduledRowId(schedule, 550, times), '09:10-band');
  assert.equal(findScheduledRowId(schedule, 555, times), null);
});

test('Street marker is automatic while Classroom manual state overrides its marker', () => {
  assert.equal(canUseAutomaticScheduleMarker('street', {status: 'playing', currentId: 'legacy'}), true);
  assert.equal(canUseAutomaticScheduleMarker('classroom', {status: 'idle', currentId: null}), true);
  assert.equal(canUseAutomaticScheduleMarker('classroom', {status: 'playing', currentId: 'band-c'}), false);
  assert.equal(canUseAutomaticScheduleMarker('classroom', {status: 'paused', currentId: 'band-c'}), false);
});
