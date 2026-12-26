import { hourToDate, MEASURES, type City, type Measure } from "./weather";

const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

export const formatNumber = (value: number) => number.format(value);
export const formatValue = (measure: Measure, value: number) => {
  const { unit } = MEASURES[measure];
  return `${formatNumber(value)}${unit === "%" ? "" : " "}${unit}`;
};
export const formatClock = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
export const formatDay = (hour: number) => day.format(hourToDate(hour));
export const formatDayTime = (hour: number) => `${formatDay(hour)}, ${formatClock(hour % 24)}`;

const CITY_COLORS: Record<City, string> = {
  Bengaluru: "var(--series-1)",
  Delhi: "var(--series-2)",
  Mumbai: "var(--series-3)",
  Chennai: "var(--series-4)",
};
export const cityColor = (city: City) => CITY_COLORS[city];
