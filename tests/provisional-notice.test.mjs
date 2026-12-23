import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('approved public timetable has no provisional warning or draft label', async () => {
  const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
  const schedule = await readFile(new URL('../data/schedule.json', import.meta.url), 'utf8');

  assert.equal(app.includes('仮タイムテーブル — 確定情報ではありません'), false);
  assert.equal(app.includes('DRAFT SCHEDULE — Not final'), false);
  assert.equal(app.includes('class="draft"'), false);
  assert.equal(app.includes("t('provisional')"), false);
  assert.equal(app.includes('class="schedule-status"'), false);
  assert.equal(css.includes('.schedule-status'), false);
  assert.equal(schedule.includes('仮'), false);
});
