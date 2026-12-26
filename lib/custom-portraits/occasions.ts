// Real order-by dates for gifting occasions. The urgency on /custom-portraits
// comes only from this arithmetic: occasion date minus the time a portrait
// actually takes. Never add invented stock, slot or viewer counts.

// Up to 2 days for the team to review the photo, about 5 to paint, and up to 7
// for delivery in India (see lib/llm-info/content.ts). Change these together.
export const REVIEW_DAYS = 2;
export const PAINTING_DAYS = 5;
export const DELIVERY_DAYS_INDIA = 7;
export const LEAD_DAYS = REVIEW_DAYS + PAINTING_DAYS + DELIVERY_DAYS_INDIA;

const DAY_MS = 86_400_000;
const IST_OFFSET_MS = 5.5 * 3_600_000;

/** A calendar date as YYYY-MM-DD. */
export type IsoDate = string;

export type Occasion = { name: string; date: IsoDate };

export type OccasionDeadline = Occasion & {
  orderBy: IsoDate;
  /** Epoch ms when the order-by day ends in India. */
  closesAt: number;
};

const toIso = (utcMs: number): IsoDate => new Date(utcMs).toISOString().slice(0, 10);
const fixed = (year: number, month: number, day: number) => toIso(Date.UTC(year, month - 1, day));

const nthSunday = (year: number, month: number, nth: number) => {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  return fixed(year, month, 1 + ((7 - firstWeekday) % 7) + (nth - 1) * 7);
};

// Festivals that follow the lunar calendar have to be listed by year.
const LUNAR_OCCASIONS: Occasion[] = [
  { name: "Raksha Bandhan", date: "2027-08-17" },
  { name: "Diwali", date: "2027-10-29" },
];

const occasionsInYear = (year: number): Occasion[] => [
  { name: "Valentine's Day", date: fixed(year, 2, 14) },
  { name: "Women's Day", date: fixed(year, 3, 8) },
  { name: "Mother's Day", date: nthSunday(year, 5, 2) },
  { name: "Father's Day", date: nthSunday(year, 6, 3) },
  { name: "Christmas", date: fixed(year, 12, 25) },
];

export const getDeadline = (date: IsoDate): { orderBy: IsoDate; closesAt: number } | null => {
  const utc = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(utc)) return null;
  const orderByUtc = utc - LEAD_DAYS * DAY_MS;
  return { orderBy: toIso(orderByUtc), closesAt: orderByUtc + DAY_MS - IST_OFFSET_MS };
};

/** The next occasions a portrait ordered now can still arrive for, soonest first. */
export const getUpcomingOccasions = (now: number, limit = 4): OccasionDeadline[] => {
  const year = new Date(now + IST_OFFSET_MS).getUTCFullYear();
  return [...occasionsInYear(year), ...occasionsInYear(year + 1), ...LUNAR_OCCASIONS]
    .flatMap((occasion) => {
      const deadline = getDeadline(occasion.date);
      return deadline && deadline.closesAt > now ? [{ ...occasion, ...deadline }] : [];
    })
    .sort((a, b) => a.closesAt - b.closesAt)
    .slice(0, limit);
};

export const formatDay = (date: IsoDate, withYear = false) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });

export const todayInIndia = (now: number): IsoDate => toIso(now + IST_OFFSET_MS);
