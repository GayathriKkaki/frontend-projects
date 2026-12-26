import type { Metadata } from "next";
import ProjectHeader from "@/components/ProjectHeader";
import WeatherDashboard from "@/features/weather/components/WeatherDashboard";

export const metadata: Metadata = {
  title: "Weather Charts",
  description: "Eleven interactive charts of hourly weather in four Indian cities, with an assistant that can change them.",
};

// Typed questions need the AI. Read when the site is built, so rebuild after adding a key.
const aiEnabled = Boolean(process.env.ANTHROPIC_API_KEY);

export default function WeatherPage() {
  return (
    <>
      <ProjectHeader title="Weather Charts" intro="Every hour of 2025 in four Indian cities, in eleven kinds of chart." />
      <main>
        <WeatherDashboard aiEnabled={aiEnabled} />
      </main>
      <footer className="site-footer weather-footer">
        <h2>About the data</h2>
        <p>
          <a href="https://open-meteo.com/">Weather data by Open-Meteo.com</a>,{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, based on ERA5 from the Copernicus Climate
          Change Service. These are estimates from a weather model for the area around each city, so they can differ from
          weather station readings. Rainfall differs the most.
        </p>
      </footer>
    </>
  );
}
