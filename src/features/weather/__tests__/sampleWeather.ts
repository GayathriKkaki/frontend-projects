import { CITIES, type City, type Measure, type WeatherData } from "../lib/weather";

const year = (valueAt: (clock: number) => number) => Array.from({ length: 8760 }, (_, hour) => valueAt(hour % 24));

/** Every day is the same: it warms from 10 to 33 °C, and 1 mm of rain falls at midnight. Mumbai gets 3 mm. */
export const sampleWeather = () =>
  Object.fromEntries(
    CITIES.map((city: City) => [
      city,
      {
        temperature: year((clock) => 10 + clock),
        humidity: year(() => 50),
        wind: year(() => 2),
        solar: year((clock) => (clock > 6 && clock < 18 ? 500 : 0)),
        rain: year((clock) => (clock === 0 ? (city === "Mumbai" ? 3 : 1) : 0)),
      } satisfies Record<Measure, number[]>,
    ]),
  ) as WeatherData;
