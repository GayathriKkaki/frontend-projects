// Downloads hourly 2025 weather for four Indian cities from Open-Meteo and
// writes it as one compact JSON file. Run with: npm run data:weather
import { writeFileSync } from "node:fs";

const CITIES = {
  Bengaluru: [12.97, 77.59],
  Delhi: [28.61, 77.21],
  Mumbai: [19.08, 72.88],
  Chennai: [13.08, 80.27],
};
const FIELDS = {
  temperature: "temperature_2m",
  humidity: "relative_humidity_2m",
  wind: "wind_speed_10m",
  solar: "shortwave_radiation",
  rain: "precipitation",
};
const HOURS = 365 * 24;

const output = {};
for (const [city, [latitude, longitude]] of Object.entries(CITIES)) {
  const query = new URLSearchParams({
    latitude,
    longitude,
    start_date: "2025-01-01",
    end_date: "2025-12-31",
    hourly: Object.values(FIELDS).join(","),
    timezone: "Asia/Kolkata",
    wind_speed_unit: "ms",
  });
  const response = await fetch(`https://archive-api.open-meteo.com/v1/archive?${query}`);
  if (!response.ok) throw new Error(`${city}: ${response.status} ${await response.text()}`);
  const { hourly } = await response.json();

  output[city] = {};
  for (const [name, field] of Object.entries(FIELDS)) {
    const values = hourly[field];
    if (values.length !== HOURS || values.some((value) => !Number.isFinite(value))) {
      throw new Error(`${city}: ${field} has missing hours`);
    }
    output[city][name] = values;
  }
}

writeFileSync("src/features/weather/data/weather.json", JSON.stringify(output));
console.log("Saved", Object.keys(output).join(", "));
