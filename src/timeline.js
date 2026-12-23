const minutes = value => {
  const [hours, mins] = value.split(':').map(Number);
  return hours * 60 + mins;
};

/**
 * Build the displayed sequence around a manually confirmed current row.
 * Source rows are never mutated. Performances and explicit breaks both keep
 * their source duration, while ordinary gaps after the selected row are
 * removed. Rows before the selected row are intentionally left unprojected so
 * their published PDF times remain unchanged.
 */
export function projectSequentialTimes(sourceRows, currentId, anchorStart) {
  const ordered = sourceRows.slice().sort((a, b) =>
    a.start.localeCompare(b.start) || a.id.localeCompare(b.id)
  );
  const currentIndex = ordered.findIndex(row => row.id === currentId);
  if (currentIndex < 0) throw new Error('Current timetable row was not found.');
  if (!Number.isInteger(anchorStart)) throw new Error('Projected start must be an integer minute.');

  const times = new Map();
  const indexById = new Map(ordered.map((row, index) => [row.id, index]));
  const duration = row => Math.max(1, minutes(row.end) - minutes(row.start));

  let cursor = anchorStart;
  for (let index = currentIndex; index < ordered.length; index += 1) {
    const row = ordered[index];
    const start = cursor;
    const end = start + duration(row);
    times.set(row.id, {start, end});
    cursor = end;
  }

  return {ordered, currentIndex, times, indexById};
}

export function shouldKeepProjectedPastRow(row, projectionDay) {
  return row.venue === 'classroom' && projectionDay === row.day;
}

export function findScheduledRowId(rows, currentMinute, getTimes) {
  return rows.find(row => {
    const time = getTimes(row);
    return currentMinute >= time.start && currentMinute < time.end;
  })?.id ?? null;
}

export function canUseAutomaticScheduleMarker(venue, runtime) {
  if (venue === 'street') return true;
  return venue === 'classroom' && !(runtime.status !== 'idle' && runtime.currentId);
}
