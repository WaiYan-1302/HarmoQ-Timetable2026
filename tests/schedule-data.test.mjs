import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const scheduleUrl = new URL('../data/schedule.json', import.meta.url);

test('final approved 2026-10-31 PDF import has the expected shape', async () => {
  const rows = JSON.parse(await readFile(scheduleUrl, 'utf8'));
  const ids = rows.map(row => row.id);

  assert.equal(rows.length, 247);
  assert.equal(rows.filter(row => row.type !== 'break').length, 214);
  assert.equal(rows.filter(row => row.type === 'break').length, 33);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(rows.some(row => row.band.includes('仮')), false);

  const counts = Object.fromEntries(
    ['1-classroom', '1-street', '2-classroom', '2-street'].map(scope => {
      const [day, venue] = scope.split('-');
      const scoped = rows.filter(row => row.day === Number(day) && row.venue === venue);
      return [scope, {
        performances: scoped.filter(row => row.type !== 'break').length,
        breaks: scoped.filter(row => row.type === 'break').length,
      }];
    }),
  );

  assert.deepEqual(counts, {
    '1-classroom': {performances: 75, breaks: 9},
    '1-street': {performances: 50, breaks: 10},
    '2-classroom': {performances: 50, breaks: 7},
    '2-street': {performances: 39, breaks: 7},
  });

  for (const [scope, scopedRows] of Map.groupBy(rows, row => `${row.day}-${row.venue}`)) {
    const sorted = scopedRows.toSorted((a, b) => a.start.localeCompare(b.start));
    for (let index = 1; index < sorted.length; index += 1) {
      assert.ok(sorted[index - 1].end <= sorted[index].start, `${scope} overlap at ${sorted[index].id}`);
    }
  }
});

test('importer points at the final approved 1031 PDFs', async () => {
  const importer = await readFile(new URL('../import_official_schedule.py', import.meta.url), 'utf8');
  assert.equal(importer.includes('教室本タイスケ1031.pdf'), true);
  assert.equal(importer.includes('ストライ本タイスケ1031.pdf'), true);
});
