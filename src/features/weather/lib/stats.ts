import { hourToDate, MEASURE_KEYS, type City, type Measure, type View, type WeatherData } from "./weather";

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** The seasons used by the India Meteorological Department. */
export const SEASONS = [
  { name: "Winter (Jan–Feb)", months: [0, 1] },
  { name: "Pre-monsoon (Mar–May)", months: [2, 3, 4] },
  { name: "Monsoon (Jun–Sep)", months: [5, 6, 7, 8] },
  { name: "Post-monsoon (Oct–Dec)", months: [9, 10, 11] },
];
export const BANDS = [
  { name: "Below 20 °C", max: 20 },
  { name: "20–25 °C", max: 25 },
  { name: "25–30 °C", max: 30 },
  { name: "30 °C and above", max: Infinity },
];
/** Up to this many hours are drawn hour by hour. Longer ranges are drawn by day. */
const HOURLY_LIMIT = 10 * 24;

type Range = Pick<View, "from" | "to">;

const MONTH_OF_HOUR = Array.from({ length: 365 * 24 }, (_, hour) => hourToDate(hour).getUTCMonth());

export const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
export const mean = (values: number[]) => sum(values) / values.length;
/** Rain adds up over time. Everything else is averaged. */
const combine = (measure: Measure, values: number[]) => (measure === "rain" ? sum(values) : mean(values));

/** Splits the hours of a range into groups, leaving out groups with no hours. */
function groupHours(values: number[], { from, to }: Range, keyOf: (hour: number) => number) {
  const groups = new Map<number, number[]>();
  for (let hour = from; hour <= to; hour++) {
    const key = keyOf(hour);
    const group = groups.get(key);
    if (group) group.push(values[hour]);
    else groups.set(key, [values[hour]]);
  }
  return groups;
}

const dayOf = (hour: number) => Math.floor(hour / 24);
const monthOf = (hour: number) => MONTH_OF_HOUR[hour];

export const isHourly = ({ from, to }: Range) => to - from < HOURLY_LIMIT;

export type TimeRow = { start: number; end: number } & Partial<Record<City, number>>;

export function timeline(data: WeatherData, view: View): TimeRow[] {
  const step = isHourly(view) ? 1 : 24;
  const rows: TimeRow[] = [];
  for (let start = view.from; start <= view.to; start = (Math.floor(start / step) + 1) * step) {
    const end = Math.min(view.to, (Math.floor(start / step) + 1) * step - 1);
    const row: TimeRow = { start, end };
    for (const city of view.cities) row[city] = combine(view.measure, data[city][view.measure].slice(start, end + 1));
    rows.push(row);
  }
  return rows;
}

export function byMonth(data: WeatherData, view: View, measure = view.measure) {
  const groups = view.cities.map((city) => [city, groupHours(data[city][measure], view, monthOf)] as const);
  return MONTHS.flatMap((month, index) => {
    if (!groups[0][1].has(index)) return [];
    const row: { month: string } & Partial<Record<City, number>> = { month };
    for (const [city, months] of groups) row[city] = combine(measure, months.get(index)!);
    return [row];
  });
}

export function byClock(data: WeatherData, view: View) {
  const groups = view.cities.map((city) => [city, groupHours(data[city][view.measure], view, (hour) => hour % 24)] as const);
  return Array.from({ length: 24 }, (_, clock) => {
    const row: { clock: number } & Partial<Record<City, number>> = { clock };
    // Always an average here, so rain is shown in mm for each hour.
    for (const [city, clocks] of groups) if (clocks.has(clock)) row[city] = mean(clocks.get(clock)!);
    return row;
  });
}

export function dailyTemperature(data: WeatherData, view: View) {
  return [...groupHours(data[view.focus].temperature, view, dayOf)].map(([day, values]) => ({
    start: day * 24,
    range: [Math.min(...values), Math.max(...values)] as [number, number],
    mean: mean(values),
  }));
}

/** Share of hours in each temperature band, from 0 to 100. */
export function temperatureBands(data: WeatherData, view: View) {
  return view.cities.map((city) => {
    const values = data[city].temperature.slice(view.from, view.to + 1);
    const counts = BANDS.map(() => 0);
    for (const value of values) counts[BANDS.findIndex(({ max }) => value < max)]++;
    return { city, ...Object.fromEntries(BANDS.map(({ name }, i) => [name, (counts[i] / values.length) * 100])) };
  });
}

const BIN_SIZES: Record<Measure, number> = { temperature: 2, humidity: 5, wind: 0.5, solar: 100, rain: 1 };

/** How often each value came up. Hours with no sun or rain are left out, as they would hide the rest. */
export function histogram(data: WeatherData, { focus, measure, from, to }: View) {
  const size = BIN_SIZES[measure];
  const skipZero = measure === "solar" || measure === "rain";
  const values = data[focus][measure].slice(from, to + 1).filter((value) => !skipZero || value > 0);
  if (values.length === 0) return [];
  const bins = new Map<number, number>();
  for (const value of values) {
    const bin = Math.floor(value / size);
    bins.set(bin, (bins.get(bin) ?? 0) + 1);
  }
  const first = Math.min(...bins.keys());
  const last = Math.max(...bins.keys());
  return Array.from({ length: last - first + 1 }, (_, i) => ({
    low: (first + i) * size,
    high: (first + i + 1) * size,
    hours: bins.get(first + i) ?? 0,
  }));
}

export function dailyPairs(data: WeatherData, view: View) {
  const temperature = groupHours(data[view.focus].temperature, view, dayOf);
  const humidity = groupHours(data[view.focus].humidity, view, dayOf);
  return [...temperature].map(([day, values]) => ({
    start: day * 24,
    temperature: mean(values),
    humidity: mean(humidity.get(day)!),
  }));
}

/** Average for each hour of the day in each month. */
export function heatmap(data: WeatherData, view: View) {
  const groups = groupHours(data[view.focus][view.measure], view, (hour) => monthOf(hour) * 24 + (hour % 24));
  const cells = [...groups].map(([key, values]) => ({ month: Math.floor(key / 24), clock: key % 24, value: mean(values) }));
  return cells.sort((a, b) => a.month - b.month || a.clock - b.clock);
}

export function rainBySeason(data: WeatherData, view: View) {
  const months = groupHours(data[view.focus].rain, view, monthOf);
  return SEASONS.map(({ name, months: inSeason }) => ({ name, mm: sum(inSeason.map((month) => sum(months.get(month) ?? []))) }));
}

export function summarise(data: WeatherData, city: City, measure: Measure, { from, to }: Range) {
  const values = data[city][measure];
  let low = from;
  let high = from;
  for (let hour = from; hour <= to; hour++) {
    if (values[hour] < values[low]) low = hour;
    if (values[hour] > values[high]) high = hour;
  }
  const inRange = values.slice(from, to + 1);
  return { mean: mean(inRange), total: sum(inRange), min: values[low], minAt: low, max: values[high], maxAt: high };
}

/** Every measure for the chosen cities, in the compact form the AI reads. */
export function report(data: WeatherData, cities: City[], { from, to }: Range) {
  const round = (value: number) => Math.round(value * 100) / 100;
  const at = (hour: number) => hourToDate(hour).toISOString().slice(0, 16);
  return cities.map((city) => ({
    city,
    ...Object.fromEntries(
      MEASURE_KEYS.map((measure) => {
        const { mean: average, total, min, minAt, max, maxAt } = summarise(data, city, measure, { from, to });
        const months = byMonth(data, { cities: [city], focus: city, measure, from, to });
        return [
          measure,
          {
            ...(measure === "rain" ? { total: round(total) } : { mean: round(average) }),
            min,
            minAt: at(minAt),
            max,
            maxAt: at(maxAt),
            byMonth: Object.fromEntries(months.map((row) => [row.month, round(row[city]!)])),
          },
        ];
      }),
    ),
  }));
}
