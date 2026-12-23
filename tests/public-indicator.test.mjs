import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('Classroom and Street get scheduled-only clock indication and Main Stage stays intact', async () => {
  const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

  assert.equal(app.includes('scheduledId('), true);
  assert.equal(app.includes('canUseAutomaticScheduleMarker'), true);
  assert.equal(app.includes("state.status==='idle'"), true);
  assert.equal(app.includes('row-state scheduled'), true);
  assert.equal(css.includes('.entry.live'), false);
  assert.equal(css.includes('.entry.scheduled-now'), true);
  assert.equal(css.includes('.live-card.active'), false);
  assert.equal(css.includes('.live-card.scheduled'), true);
  assert.equal(app.includes('stage-current'), true);
  assert.equal(css.includes('.mainstage-slot.stage-current'), true);
});
