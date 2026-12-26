export const CITIES = ["Bengaluru", "Delhi", "Mumbai", "Chennai"] as const;
export type City = (typeof CITIES)[number];

export const MEASURES = {
  temperature: { label: "Temperature", unit: "°C" },
  humidity: { label: "Humidity", unit: "%" },
  wind: { label: "Wind speed", unit: "m/s" },
  solar: { label: "Sunlight", unit: "W/m²" },
  rain: { label: "Rainfall", unit: "mm" },
} as const;
export type Measure = keyof typeof MEASURES;
export const MEASURE_KEYS = Object.keys(MEASURES) as Measure[];

/** One number for every hour of 2025, for each city and measure. */
export type WeatherData = Record<City, Record<Measure, number[]>>;

export type View = {
  /** Shown in the charts that compare cities. */
  cities: City[];
  /** Shown in the charts about one city. */
  focus: City;
  measure: Measure;
  /** Hours since 1 January 2025, 00:00 in India. Both ends are included. */
  from: number;
  to: number;
};

export const YEAR = 2025;
export const LAST_HOUR = 365 * 24 - 1;
const HOUR_MS = 3_600_000;
const YEAR_START = Date.UTC(YEAR, 0, 1);

// Times are Indian local time held as if they were UTC, so they look the same in every time zone.
export const hourToDate = (hour: number) => new Date(YEAR_START + hour * HOUR_MS);
export const hourOf = (month: number, day: number, hour = 0) => (Date.UTC(YEAR, month - 1, day, hour) - YEAR_START) / HOUR_MS;

/** The format a date and time input uses: 2025-05-01T14:00 */
export const toInputValue = (hour: number) => hourToDate(hour).toISOString().slice(0, 16);

/** Returns null unless the text is a real date and time in 2025. */
export function fromInputValue(text: string): number | null {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(text)) return null;
  const time = Date.parse(`${text}Z`);
  // Dates such as 31 February either fail to parse or roll over to another day.
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 16) !== text) return null;
  const hour = Math.floor((time - YEAR_START) / HOUR_MS);
  return hour >= 0 && hour <= LAST_HOUR ? hour : null;
}

export const DEFAULT_VIEW: View = {
  cities: [...CITIES],
  focus: "Bengaluru",
  measure: "temperature",
  from: 0,
  to: LAST_HOUR,
};

export const PRESETS = [
  { label: "All of 2025", from: 0, to: LAST_HOUR },
  { label: "Summer (Mar–May)", from: hourOf(3, 1), to: hourOf(5, 31, 23) },
  { label: "Monsoon (Jun–Sep)", from: hourOf(6, 1), to: hourOf(9, 30, 23) },
  { label: "December", from: hourOf(12, 1), to: LAST_HOUR },
  { label: "Last 7 days of 2025", from: hourOf(12, 25), to: LAST_HOUR },
];

const isCity = (value: unknown): value is City => CITIES.includes(value as City);

/** Checks a view that came from the browser or the AI. Anything left out keeps its current value. */
export function mergeView(change: unknown, current: View): View | null {
  if (typeof change !== "object" || change === null) return null;
  const { cities = current.cities, focus = current.focus, measure = current.measure, from = current.from, to = current.to } =
    change as Partial<Record<keyof View, unknown>>;
  if (!Array.isArray(cities) || cities.length === 0 || !cities.every(isCity)) return null;
  if (!isCity(focus) || !MEASURE_KEYS.includes(measure as Measure)) return null;
  if (!Number.isInteger(from) || !Number.isInteger(to)) return null;
  const range = { from: from as number, to: to as number };
  if (range.from < 0 || range.to > LAST_HOUR || range.from >= range.to) return null;
  // Kept in a fixed order so each city always has the same place and colour.
  return { cities: CITIES.filter((city) => cities.includes(city)), focus, measure: measure as Measure, ...range };
}
