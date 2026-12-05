// Shared date handling for the public event lists (home + /events).
//
// `events.date` is a date-only ISO string ("YYYY-MM-DD") written by the
// create form, but Express-written documents may hold a full ISO string or a
// BSON Date, so normalize all three to a "YYYY-MM-DD" key.
export function eventDateKey(value) {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? null
      : value.toISOString().slice(0, 10);
  }

  const raw = String(value);

  // Fast path: already a date-only string. Reject impossible dates such as
  // "2026-02-30" (they roll over and no longer round-trip).
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const parsed = new Date(`${raw}T00:00:00Z`);
    return Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== raw
      ? null
      : raw;
  }

  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime())
    ? null
    : parsed.toISOString().slice(0, 10);
}

// Upcoming = today or later. Date-only strings compare chronologically as
// plain strings, so the UTC "today" key is enough (same rule as /api/events).
// Undated / invalid-date events are dropped — they can't be confirmed upcoming.
export function upcomingEvents(events, { limit } = {}) {
  if (!Array.isArray(events)) return [];

  const today = new Date().toISOString().slice(0, 10);

  const upcoming = events
    .map((event) => ({ event, dateKey: eventDateKey(event?.date) }))
    .filter(({ dateKey }) => dateKey !== null && dateKey >= today)
    .sort((a, b) => {
      if (a.dateKey !== b.dateKey) return a.dateKey < b.dateKey ? -1 : 1;

      // Same day: earlier time first, missing time last. "HH:MM" from
      // <input type="time"> sorts chronologically as a string.
      const aTime = String(a.event?.time ?? "");
      const bTime = String(b.event?.time ?? "");
      if (aTime !== bTime) {
        if (!aTime) return 1;
        if (!bTime) return -1;
        return aTime < bTime ? -1 : 1;
      }

      return String(a.event?.title ?? "").localeCompare(
        String(b.event?.title ?? "")
      );
    })
    .map(({ event }) => event);

  return typeof limit === "number" ? upcoming.slice(0, limit) : upcoming;
}
