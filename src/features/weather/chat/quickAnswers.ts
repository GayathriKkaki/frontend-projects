import { formatDayTime, formatValue } from "../lib/format";
import { summarise } from "../lib/stats";
import { hourOf, type City, type Measure, type View, type WeatherData } from "../lib/weather";

type Answer = { text: string; view?: Partial<View> };
export type QuickQuestion = { question: string; answer: (data: WeatherData, view: View) => Answer };

function top(data: WeatherData, view: View, measure: Measure, score: "max" | "total") {
  const results = view.cities.map((city: City) => ({ city, ...summarise(data, city, measure, view) }));
  return results.reduce((best, next) => (next[score] > best[score] ? next : best));
}

/** Answered by plain code from the data, so they work without the AI. */
export const QUICK_QUESTIONS: QuickQuestion[] = [
  {
    question: "Which city got the hottest?",
    answer(data, view) {
      const { city, max, maxAt } = top(data, view, "temperature", "max");
      return {
        text: `${city} got the hottest, at ${formatValue("temperature", max)} on ${formatDayTime(maxAt)}. The charts now show temperature.`,
        view: { measure: "temperature", focus: city },
      };
    },
  },
  {
    question: "Where did it rain the most?",
    answer(data, view) {
      const { city, total } = top(data, view, "rain", "total");
      if (total === 0) return { text: "None of these cities had rain in this period." };
      return {
        text: `${city} had the most rain, with ${formatValue("rain", total)} in total. The charts now show rainfall.`,
        view: { measure: "rain", focus: city },
      };
    },
  },
  {
    question: "Show me Delhi in May",
    answer(data) {
      const range = { from: hourOf(5, 1), to: hourOf(5, 31, 23) };
      const { mean, max } = summarise(data, "Delhi", "temperature", range);
      return {
        text: `The charts now show Delhi in May. It averaged ${formatValue("temperature", mean)} and peaked at ${formatValue("temperature", max)}.`,
        view: { ...range, cities: ["Delhi"], focus: "Delhi", measure: "temperature" },
      };
    },
  },
];
