import { byMonth, heatmap, histogram, rainBySeason, report, summarise, temperatureBands, timeline } from "../lib/stats";
import { DEFAULT_VIEW, fromInputValue, hourOf, LAST_HOUR, mergeView, toInputValue } from "../lib/weather";
import { sampleWeather } from "./sampleWeather";

const data = sampleWeather();
const view = DEFAULT_VIEW;

describe("dates", () => {
  it("converts to and from a date and time input", () => {
    expect(toInputValue(0)).toBe("2025-01-01T00:00");
    expect(toInputValue(LAST_HOUR)).toBe("2025-12-31T23:00");
    expect(fromInputValue("2025-05-01T14:00")).toBe(hourOf(5, 1, 14));
  });

  it.each(["", "2025-02-30T00:00", "2024-12-31T23:00", "2026-01-01T00:00", "yesterday"])("rejects %p", (text) => {
    expect(fromInputValue(text)).toBeNull();
  });
});

describe("mergeView", () => {
  it("keeps what is left out and puts cities in a fixed order", () => {
    expect(mergeView({ cities: ["Mumbai", "Delhi"] }, view)).toEqual({ ...view, cities: ["Delhi", "Mumbai"] });
  });

  it.each([null, { cities: [] }, { cities: ["Paris"] }, { measure: "toString" }, { from: 5, to: 5 }, { to: LAST_HOUR + 1 }, { from: 1.5 }])(
    "rejects %j",
    (change) => expect(mergeView(change, view)).toBeNull(),
  );
});

describe("stats", () => {
  it("draws short ranges by hour and long ones by day, without crossing the ends", () => {
    expect(timeline(data, { ...view, from: 5, to: 28 })).toHaveLength(24);
    const daily = timeline(data, { ...view, from: 12, to: 12 + 20 * 24 });
    expect(daily).toHaveLength(21);
    expect(daily[0]).toMatchObject({ start: 12, end: 23 });
    expect(daily.at(-1)).toMatchObject({ start: 480, end: 492 });
  });

  it("averages temperature but adds up rain", () => {
    expect(byMonth(data, view)[0].Delhi).toBeCloseTo(21.5);
    expect(byMonth(data, view, "rain")[0].Delhi).toBeCloseTo(31);
    expect(byMonth(data, { ...view, from: hourOf(3, 5), to: hourOf(4, 2) }).map(({ month }) => month)).toEqual(["Mar", "Apr"]);
  });

  it("shares out every hour between the temperature bands", () => {
    const [{ city, ...shares }] = temperatureBands(data, view);
    expect(city).toBe("Bengaluru");
    expect(Object.values<number>(shares).reduce((a, b) => a + b, 0)).toBeCloseTo(100);
  });

  it("counts every hour once, except hours without rain", () => {
    const hours = (measure: "temperature" | "rain") => histogram(data, { ...view, measure }).reduce((n, bin) => n + bin.hours, 0);
    expect(hours("temperature")).toBe(8760);
    expect(hours("rain")).toBe(365);
  });

  it("covers every month and hour, and every season", () => {
    expect(heatmap(data, view)).toHaveLength(12 * 24);
    expect(rainBySeason(data, view).map(({ mm }) => mm)).toEqual([59, 92, 122, 92]);
  });

  it("finds the highest and lowest hours in the range", () => {
    expect(summarise(data, "Delhi", "temperature", { from: 24, to: 47 })).toMatchObject({ min: 10, minAt: 24, max: 33, maxAt: 47 });
  });

  it("reports each measure's own figures, even when given a whole view", () => {
    const [delhi] = report(data, ["Delhi"], { ...view, to: 47 });
    expect(delhi).toMatchObject({
      temperature: { mean: 21.5, byMonth: { Jan: 21.5 } },
      humidity: { mean: 50, byMonth: { Jan: 50 } },
      rain: { total: 2, byMonth: { Jan: 2 } },
    });
  });
});
