"use client";

import { useCallback, useEffect, useState } from "react";
import Chat from "../chat/Chat";
import { formatDayTime } from "../lib/format";
import { DEFAULT_VIEW, mergeView, type View, type WeatherData } from "../lib/weather";
import Charts from "./Charts";
import ViewControls from "./ViewControls";

async function fetchWeather(): Promise<WeatherData> {
  const response = await fetch("/data/weather.json");
  if (!response.ok) throw new Error(`Weather data: ${response.status}`);
  return response.json();
}

export default function WeatherDashboard({ aiEnabled }: { aiEnabled: boolean }) {
  const [view, setView] = useState(DEFAULT_VIEW);
  const [data, setData] = useState<WeatherData | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    fetchWeather().then(setData, () => setFailed(true));
  }, []);
  useEffect(load, [load]);

  const change = (update: Partial<View>) => setView((current) => mergeView(update, current) ?? current);

  return (
    <section aria-labelledby="weather-heading">
      <h2 id="weather-heading">Explore the weather</h2>
      <ViewControls view={view} onChange={change} />
      <p className="note" role="status">
        Showing {formatDayTime(view.from)} to {formatDayTime(view.to)}, Indian time.
      </p>
      {data ? (
        <>
          <Charts data={data} view={view} onRange={change} />
          <Chat data={data} view={view} onView={change} aiEnabled={aiEnabled} />
        </>
      ) : failed ? (
        <div className="card message" role="alert">
          <p>The weather data didn&apos;t load. Check your connection and try again.</p>
          <button
            type="button"
            className="button"
            onClick={() => {
              setFailed(false);
              load();
            }}
          >
            Try again
          </button>
        </div>
      ) : (
        <p className="card">Loading charts…</p>
      )}
    </section>
  );
}
