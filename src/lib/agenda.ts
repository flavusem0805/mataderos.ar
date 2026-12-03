const BA_SHIFT_MS = 3 * 60 * 60 * 1000;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export const BA_TZ = 'America/Argentina/Buenos_Aires';

export interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * Next weekly instant in America/Argentina/Buenos_Aires (ART, UTC−3, no DST).
 * `weekday` uses JS convention: 0 Sunday … 6 Saturday.
 */
export function nextWeeklyInstant(
  weekday: number,
  hour: number,
  minute: number,
  from = Date.now()
): number {
  const shifted = new Date(from - BA_SHIFT_MS);
  const baWeekday = shifted.getUTCDay();
  let delta = (weekday - baWeekday + 7) % 7;
  const baMinutes = shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
  const targetMinutes = hour * 60 + minute;
  if (delta === 0 && baMinutes >= targetMinutes) {
    delta = 7;
  }
  const wall = Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate() + delta,
    hour,
    minute,
    0,
    0
  );
  return wall + BA_SHIFT_MS;
}

export interface VenueClock {
  nextStart: number;
  previousStart: number;
  inProgress: boolean;
}

export function venueClock(
  weekday: number,
  hour: number,
  minute: number,
  durationHours: number,
  from = Date.now()
): VenueClock {
  const upcoming = nextWeeklyInstant(weekday, hour, minute, from);
  const previousStart = upcoming - WEEK_MS;
  const durationMs = durationHours * 60 * 60 * 1000;
  const inProgress = from >= previousStart && from < previousStart + durationMs;
  return { nextStart: upcoming, previousStart, inProgress };
}

export function splitRemaining(ms: number): Remaining {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60
  };
}

export function formatBaDate(ts: number): string {
  const raw = new Intl.DateTimeFormat('es-AR', {
    timeZone: BA_TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(new Date(ts));
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function formatBaTime(ts: number): string {
  return new Intl.DateTimeFormat('es-AR', {
    timeZone: BA_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).format(new Date(ts));
}

export function formatBaDay(ts: number): string {
  const raw = new Intl.DateTimeFormat('es-AR', {
    timeZone: BA_TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(new Date(ts));
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export interface BaDayMonth {
  day: string;
  month: string;
  weekdayShort: string;
}

export function formatBaDayMonth(ts: number): BaDayMonth {
  const date = new Date(ts);
  const day = new Intl.DateTimeFormat('es-AR', { timeZone: BA_TZ, day: '2-digit' }).format(date);
  const month = new Intl.DateTimeFormat('es-AR', { timeZone: BA_TZ, month: 'short' })
    .format(date)
    .replace('.', '')
    .toUpperCase();
  const weekdayShort = new Intl.DateTimeFormat('es-AR', { timeZone: BA_TZ, weekday: 'short' })
    .format(date)
    .replace('.', '')
    .toUpperCase();
  return { day, month, weekdayShort };
}

export function formatBaShortDate(ts: number): string {
  const date = new Date(ts);
  const parts = new Intl.DateTimeFormat('es-AR', {
    timeZone: BA_TZ,
    day: '2-digit',
    month: '2-digit'
  }).formatToParts(date);
  const day = parts.find((p) => p.type === 'day')?.value ?? '';
  const month = parts.find((p) => p.type === 'month')?.value ?? '';
  return `${day}/${month}`;
}

export type AgendaStatus = 'in-progress' | 'upcoming' | 'past';

export interface DatedAgendaWindow {
  startsAt: string;
  endsAt: string;
}

export function agendaTimestamps(item: DatedAgendaWindow): { startTs: number; endTs: number } {
  return {
    startTs: Date.parse(item.startsAt),
    endTs: Date.parse(item.endsAt)
  };
}

export function agendaStatus(item: DatedAgendaWindow, now: number): AgendaStatus {
  const { startTs, endTs } = agendaTimestamps(item);
  if (now >= startTs && now < endTs) return 'in-progress';
  if (now < startTs) return 'upcoming';
  return 'past';
}

/**
 * Ventana del fin de semana actual o próximo (viernes 00:00 a domingo 23:59:59)
 * en hora de Buenos Aires (ART, UTC-3).
 */
export function baWeekendWindow(now: number): { startTs: number; endTs: number } {
  const shifted = new Date(now - BA_SHIFT_MS);
  const weekday = shifted.getUTCDay(); // 0 dom, 1 lun ... 5 vie, 6 sab
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth();
  const day = shifted.getUTCDate();

  let startDelta: number;
  let endDelta: number;
  if (weekday === 0) {
    // Domingo: hoy hasta fin de domingo
    startDelta = 0;
    endDelta = 0;
  } else if (weekday === 5 || weekday === 6) {
    // Viernes o sábado: desde hoy hasta el domingo
    startDelta = 0;
    endDelta = 7 - weekday;
  } else {
    // Lunes a jueves: próximo viernes a domingo
    startDelta = 5 - weekday;
    endDelta = 7 - weekday;
  }

  const startWall = Date.UTC(year, month, day + startDelta, 0, 0, 0, 0);
  const endWall = Date.UTC(year, month, day + endDelta, 23, 59, 59, 999);
  return {
    startTs: startWall + BA_SHIFT_MS,
    endTs: endWall + BA_SHIFT_MS
  };
}

export type WeekendDayPhase = 'friday' | 'saturday' | 'sunday';

export interface WeekendModeState {
  active: boolean;
  phase: WeekendDayPhase | null;
  forced: 'finde' | 'semana' | null;
}

/**
 * Determina si rige el Modo Fin de Semana en hora de Buenos Aires (ART, UTC-3):
 * viernes desde las 15:00 hs hasta domingo 23:59:59 hs.
 * Admite override por query string (`?modo=finde`, `viernes`, `sabado`, `domingo`, `semana`).
 */
export function getBaWeekendMode(now: number, override?: string | null): WeekendModeState {
  const shifted = new Date(now - BA_SHIFT_MS);
  const weekday = shifted.getUTCDay(); // 0 dom, 1 lun ... 5 vie, 6 sab
  const hour = shifted.getUTCHours();

  const naturalPhase: WeekendDayPhase | null =
    weekday === 0
      ? 'sunday'
      : weekday === 6
        ? 'saturday'
        : weekday === 5 && hour >= 15
          ? 'friday'
          : null;

  const clean = override?.trim().toLowerCase();
  if (clean === 'semana' || clean === 'normal' || clean === 'off') {
    return { active: false, phase: null, forced: 'semana' };
  }
  if (clean === 'viernes') {
    return { active: true, phase: 'friday', forced: 'finde' };
  }
  if (clean === 'sabado' || clean === 'sábado') {
    return { active: true, phase: 'saturday', forced: 'finde' };
  }
  if (clean === 'domingo') {
    return { active: true, phase: 'sunday', forced: 'finde' };
  }
  if (clean === 'finde' || clean === 'fiesta' || clean === 'on') {
    return { active: true, phase: naturalPhase ?? 'sunday', forced: 'finde' };
  }

  return {
    active: naturalPhase !== null,
    phase: naturalPhase,
    forced: null
  };
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function buildIcsContent(item: {
  id: string;
  title: string;
  venueName: string;
  place: string;
  barrio: string;
  description: string;
  startsAt: string;
  endsAt: string;
  source?: { label: string; url: string };
}): string {
  const { startTs, endTs } = agendaTimestamps(item);
  const toIcsDate = (ts: number) =>
    new Date(ts).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const fullDescription = item.source
    ? `${item.description}\nFuente (${item.source.label}): ${item.source.url}`
    : item.description;
  const location = item.place.toLowerCase().includes(item.barrio.toLowerCase())
    ? `${item.place}, CABA`
    : `${item.place}, ${item.barrio}, CABA`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mataderos.ar//Agenda//ES',
    'BEGIN:VEVENT',
    `UID:${item.id}@mataderos.ar`,
    `DTSTART:${toIcsDate(startTs)}`,
    `DTEND:${toIcsDate(endTs)}`,
    `SUMMARY:${escapeIcsText(`${item.title} — ${item.venueName}`)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(fullDescription)}`,
    ...(item.source ? [`URL:${item.source.url}`] : []),
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

