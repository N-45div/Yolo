// NYSE trading calendar in US Eastern time: regular hours, holidays, early closes.
// The gap engine needs the exact instant of the last official close.

const HOLIDAYS = new Set([
  // 2026
  "2026-01-01", "2026-01-19", "2026-02-16", "2026-04-03", "2026-05-25",
  "2026-06-19", "2026-07-03", "2026-09-07", "2026-11-26", "2026-12-25",
  // 2027
  "2027-01-01", "2027-01-18", "2027-02-15", "2027-03-26", "2027-05-31",
  "2027-06-18", "2027-07-05", "2027-09-06", "2027-11-25", "2027-12-24",
]);

// Days the market closes at 13:00 ET.
const EARLY_CLOSES = new Set(["2026-11-27", "2026-12-24", "2027-11-26"]);

const OPEN_MIN = 9 * 60 + 30;
const CLOSE_MIN = 16 * 60;
const EARLY_CLOSE_MIN = 13 * 60;
const TZ = "America/New_York";

const fmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Wall-clock date ("YYYY-MM-DD") and minutes since midnight in New York. */
export function etParts(at: Date): { date: string; minutes: number } {
  const p = Object.fromEntries(fmt.formatToParts(at).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

/** The UTC instant of a New York wall-clock time. Handles DST. */
export function etWallToUtc(date: string, minutes: number): Date {
  const [y, m, d] = date.split("-").map(Number);
  const wanted = Date.UTC(y, m - 1, d, 0, minutes);
  // First guess with EST (UTC-5), then correct by however far off the ET wall clock is.
  let guess = wanted + 5 * 3_600_000;
  for (let i = 0; i < 2; i++) {
    const got = etParts(new Date(guess));
    const [gy, gm, gd] = got.date.split("-").map(Number);
    const gotWall = Date.UTC(gy, gm - 1, gd, 0, got.minutes);
    guess += wanted - gotWall;
  }
  return new Date(guess);
}

function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n, 12)).toISOString().slice(0, 10);
}

export function isTradingDay(date: string): boolean {
  const [y, m, d] = date.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay();
  return dow >= 1 && dow <= 5 && !HOLIDAYS.has(date);
}

function closeMinutes(date: string): number {
  return EARLY_CLOSES.has(date) ? EARLY_CLOSE_MIN : CLOSE_MIN;
}

export type MarketStatus = {
  wallStreetOpen: boolean;
  /** The most recent official close at or before `now`. */
  lastClose: Date;
  /** ET trading date of that close, e.g. "2026-12-04". */
  lastCloseDate: string;
  nextOpen: Date;
};

export function marketStatus(now: Date = new Date()): MarketStatus {
  const { date, minutes } = etParts(now);
  const tradingToday = isTradingDay(date);
  const close = closeMinutes(date);
  const wallStreetOpen = tradingToday && minutes >= OPEN_MIN && minutes < close;

  let lastCloseDate: string;
  if (tradingToday && minutes >= close) {
    lastCloseDate = date;
  } else {
    lastCloseDate = addDays(date, -1);
    while (!isTradingDay(lastCloseDate)) lastCloseDate = addDays(lastCloseDate, -1);
  }

  let nextOpenDate: string;
  if (tradingToday && minutes < OPEN_MIN) {
    nextOpenDate = date;
  } else {
    nextOpenDate = addDays(date, 1);
    while (!isTradingDay(nextOpenDate)) nextOpenDate = addDays(nextOpenDate, 1);
  }

  return {
    wallStreetOpen,
    lastClose: etWallToUtc(lastCloseDate, closeMinutes(lastCloseDate)),
    lastCloseDate,
    nextOpen: etWallToUtc(nextOpenDate, OPEN_MIN),
  };
}
