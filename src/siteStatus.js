export const COLOMBO_TZ = 'Asia/Colombo';

// Everything here compares calendar dates on Sri Lanka time so the schedule
// flips at local midnight, not at the visitor's timezone.
export const ORDER_PAUSE = Object.freeze({
  endsOn: '2027-08-31',
});

export const LOOK_FINALE = Object.freeze({
  liveFrom: '2027-08-31',
});

export const NEW_YEAR_CELEBRATION = Object.freeze({
  year: 2027,
  startsOn: '2026-12-31',
  endsOn: '2027-01-31',
});

export function newYearStatus(now = new Date()) {
  const today = colomboDateKey(now);
  return {
    active: today >= NEW_YEAR_CELEBRATION.startsOn && today <= NEW_YEAR_CELEBRATION.endsOn,
    year: NEW_YEAR_CELEBRATION.year,
    endsOn: NEW_YEAR_CELEBRATION.endsOn,
  };
}

export const lookDrops = Object.freeze([
  { id: 1, part: 'chrome', liveFrom: '2027-01-01', label: 'Page shell, navbar, footer and loading screen' },
  { id: 2, part: 'homeHero', liveFrom: '2027-02-01', label: 'Home hero' },
  { id: 3, part: 'homeSections', liveFrom: '2027-03-01', label: 'Home featured project and reviews' },
  { id: 4, part: 'projects', liveFrom: '2027-04-01', label: 'Projects and case studies' },
  { id: 5, part: 'about', liveFrom: '2027-05-01', label: 'About, Developer and service page' },
  { id: 6, part: 'pricing', liveFrom: '2027-06-01', label: 'Pricing and plan cards' },
  { id: 7, part: 'pages', liveFrom: '2027-07-01', label: 'Reviews, Contact and legal pages' },
]);

const dropByPart = Object.fromEntries(lookDrops.map((drop) => [drop.part, drop.id]));
const dropModes = new Set(lookDrops.map((drop) => `drop-${drop.id}`));

const dateKeyFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: COLOMBO_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const longDateFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
const shortDateFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });

export function colomboDateKey(date = new Date()) {
  return dateKeyFormatter.format(date);
}

function dateFromKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function normalizeDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = dateFromKey(value);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : value;
}

export function formatColomboDate(value, { short = false } = {}) {
  const key = normalizeDateKey(value) ?? ORDER_PAUSE.endsOn;
  return (short ? shortDateFormatter : longDateFormatter).format(dateFromKey(key));
}

export function normalizeExperienceSettings(settings) {
  const source = settings && typeof settings === 'object' ? settings : {};
  return {
    orderMode: source.orderMode === 'open' || source.orderMode === 'paused' ? source.orderMode : 'auto',
    reopenOn: normalizeDateKey(source.reopenOn) ?? ORDER_PAUSE.endsOn,
    lookMode:
      source.lookMode === 'legacy' || source.lookMode === 'final' || dropModes.has(source.lookMode)
        ? source.lookMode
        : 'auto',
  };
}

export function orderStatus(now = new Date(), settings) {
  const { orderMode, reopenOn } = normalizeExperienceSettings(settings);
  const today = colomboDateKey(now);
  const open = orderMode === 'open' || (orderMode === 'auto' && today >= reopenOn);
  const daysLeft = open ? 0 : Math.max(0, Math.round((dateFromKey(reopenOn) - dateFromKey(today)) / 86_400_000));
  return { open, orderMode, reopenOn, daysLeft };
}

export function lookStatus(now = new Date(), settings) {
  const { lookMode } = normalizeExperienceSettings(settings);
  const today = colomboDateKey(now);
  let level = lookDrops.filter((drop) => today >= drop.liveFrom).length;
  if (lookMode === 'legacy') level = 0;
  else if (lookMode === 'final' || dropModes.has(lookMode)) level = Number(lookMode === 'final' ? lookDrops.length : lookMode.slice(5));
  const finale = lookMode === 'final' || (lookMode === 'auto' && today >= LOOK_FINALE.liveFrom);
  return {
    level,
    total: lookDrops.length,
    finale,
    lookMode,
    pinned: lookMode !== 'auto',
    nextDrop: lookMode === 'auto' ? lookDrops.find((drop) => today < drop.liveFrom) ?? null : null,
  };
}

// Private admin preview: show the complete new look for one signed-in admin
// without saving `lookMode: 'final'` for the public.
export function withFullLookPreview(settings, previewing = false) {
  const normalized = normalizeExperienceSettings(settings);
  return previewing ? { ...normalized, lookMode: 'final' } : normalized;
}

export function resolveExperience(now = new Date(), settings) {
  const orders = orderStatus(now, settings);
  const look = lookStatus(now, settings);
  return {
    orders,
    look,
    newYear: newYearStatus(now),
    isLive: (part) => look.level >= (dropByPart[part] ?? Infinity),
  };
}
