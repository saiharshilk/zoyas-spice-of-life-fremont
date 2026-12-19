import type { Day, WeeklyHours } from '../content/business';

export const DAYS: Day[] = [
  'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday',
];
export type OpenStatus =
  | { open: true; until: string }
  | { open: false; next: { day: Day; time: string; today: boolean } | null };

const mins = (s: string) => {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
};

export function formatTime(s: string) {
  const [h, m] = s.split(':').map(Number);
  const hour = ((h + 11) % 12) + 1;
  return `${hour}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h % 24 < 12 ? 'AM' : 'PM'}`;
}

/** Weekday and minute of the day at the restaurant, wherever the visitor is. */
export function localNow(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return {
    day: DAYS.indexOf(get('weekday').toLowerCase() as Day),
    minute: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

export function openStatus(hours: WeeklyHours, now: Date, timeZone: string): OpenStatus {
  const { day, minute } = localNow(now, timeZone);
  const ranges = (d: number) => {
    const r = hours[DAYS[(d + 7) % 7]];
    return r === 'closed' ? [] : r;
  };
  // Yesterday's service can run past midnight.
  for (const r of ranges(day - 1)) {
    if (mins(r.close) <= mins(r.open) && minute < mins(r.close)) return { open: true, until: r.close };
  }
  for (const r of ranges(day)) {
    const o = mins(r.open);
    const c = mins(r.close) <= o ? mins(r.close) + 1440 : mins(r.close);
    if (minute >= o && minute < c) return { open: true, until: r.close };
  }
  for (let i = 0; i <= 7; i++) {
    const next = ranges(day + i)
      .filter((r) => i > 0 || mins(r.open) > minute)
      .sort((a, b) => mins(a.open) - mins(b.open))[0];
    if (next) return { open: false, next: { day: DAYS[(day + i) % 7], time: next.open, today: i === 0 } };
  }
  return { open: false, next: null };
}
