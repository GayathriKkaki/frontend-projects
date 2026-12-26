"use client";

import { useMemo, useState } from "react";
import {
  Area, Bar, BarChart, Brush, CartesianGrid, Cell, ComposedChart, Line, LineChart, Pie, PieChart, PolarAngleAxis,
  PolarGrid, PolarRadiusAxis, Radar, RadarChart, RadialBar, RadialBarChart, ResponsiveContainer, Scatter, ScatterChart,
  Tooltip, Treemap, XAxis, YAxis,
} from "recharts";
import { cityColor, formatClock, formatDay, formatDayTime, formatNumber, formatValue } from "../lib/format";
import {
  BANDS, byClock, byMonth, dailyPairs, dailyTemperature, heatmap, histogram, isHourly, mean, MONTHS, rainBySeason, sum,
  temperatureBands, timeline,
} from "../lib/stats";
import { MEASURES, type City, type View, type WeatherData } from "../lib/weather";
import ChartCard from "./ChartCard";
import ChartTooltip from "./ChartTooltip";
import HeatmapChart from "./HeatmapChart";

const tick = { fill: "var(--muted)", fontSize: 13 };
const xAxis = { tickLine: false, axisLine: { stroke: "var(--axis)" }, tick, minTickGap: 28 };
const yAxis = { tickLine: false, axisLine: false, tick, width: 48, tickFormatter: formatNumber };
const margin = { top: 8, right: 12, bottom: 0, left: 0 };
const cursor = { stroke: "var(--axis)" };
const barCursor = { fill: "var(--hover)" };
const still = { isAnimationActive: false } as const;
const BAND_COLORS = ["var(--band-1)", "var(--band-2)", "var(--band-3)", "var(--band-4)"];

type Props = { data: WeatherData; view: View; onRange: (range: Pick<View, "from" | "to">) => void };

export default function Charts({ data, view, onRange }: Props) {
  const { cities, focus, measure } = view;
  const { label } = MEASURES[measure];
  const legend = cities.map((city) => ({ label: city, color: cityColor(city) }));
  const isRain = measure === "rain";

  const rows = useMemo(
    () => ({
      time: timeline(data, view),
      months: byMonth(data, view),
      rainMonths: byMonth(data, view, "rain"),
      clock: byClock(data, view),
      temperature: dailyTemperature(data, view),
      bands: temperatureBands(data, view),
      bins: histogram(data, view),
      pairs: dailyPairs(data, view),
      heat: heatmap(data, view),
      seasons: rainBySeason(data, view).map((season, i) => ({ ...season, fill: BAND_COLORS[i] })),
      humidity: view.cities.map((city) => ({
        city,
        value: mean(data[city].humidity.slice(view.from, view.to + 1)),
        fill: cityColor(city),
      })),
    }),
    [data, view],
  );

  const cityRows = (row: Partial<Record<City, number>>) =>
    cities.flatMap((city) =>
      row[city] === undefined ? [] : [{ label: city, value: formatValue(measure, row[city]), color: cityColor(city) }],
    );
  const cityCells = (row: Partial<Record<City, number>>) => cities.map((city) => row[city] ?? "–");
  const hourly = isHourly(view);
  const seasonTotal = sum(rows.seasons.map(({ mm }) => mm));
  const rainTree = cities
    .map((city) => ({
      name: city,
      children: rows.rainMonths
        .filter((row) => row[city]! > 0)
        .map((row) => ({ name: `${city} ${row.month}`, month: row.month, city, mm: row[city]! })),
    }))
    .filter(({ children }) => children.length > 0);

  return (
    <div className="weather-grid">
      <TimeChart key={`${view.from}-${view.to}`} rows={rows.time} view={view} hourly={hourly} onRange={onRange} />

      <ChartCard
        title={`${label} by month`}
        note={isRain ? "Bar chart. Total for each month." : "Bar chart. Average for each month."}
        legend={legend}
        columns={["Month", ...cities]}
        rows={rows.months.map((row) => [row.month, ...cityCells(row)])}
      >
        <div className="weather-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows.months} margin={margin} barGap={2} accessibilityLayer>
              <CartesianGrid vertical={false} stroke="var(--grid)" />
              <XAxis dataKey="month" {...xAxis} minTickGap={8} />
              <YAxis {...yAxis} />
              <Tooltip
                cursor={barCursor}
                content={({ active, payload }) => {
                  const row = payload?.[0]?.payload as (typeof rows.months)[number] | undefined;
                  return active && row ? <ChartTooltip title={row.month} rows={cityRows(row)} /> : null;
                }}
              />
              {cities.map((city) => (
                <Bar key={city} dataKey={city} fill={cityColor(city)} radius={[3, 3, 0, 0]} maxBarSize={24} {...still} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ChartCard
        title={`${label} around the clock`}
        note="Radar chart. Average for each hour of the day."
        legend={legend}
        columns={["Hour", ...cities]}
        rows={rows.clock.map((row) => [formatClock(row.clock), ...cityCells(row)])}
      >
        <div className="weather-chart">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={rows.clock} outerRadius="78%" accessibilityLayer>
              <PolarGrid stroke="var(--grid)" />
              <PolarAngleAxis dataKey="clock" tick={tick} tickFormatter={(clock: number) => (clock % 3 ? "" : formatClock(clock))} />
              <PolarRadiusAxis tick={false} axisLine={false} domain={[0, (max: number) => max || 1]} tickCount={4} />
              <Tooltip
                content={({ active, payload }) => {
                  const row = payload?.[0]?.payload as (typeof rows.clock)[number] | undefined;
                  return active && row ? <ChartTooltip title={formatClock(row.clock)} rows={cityRows(row)} /> : null;
                }}
              />
              {cities.map((city) => (
                <Radar key={city} dataKey={city} stroke={cityColor(city)} strokeWidth={2} fill={cityColor(city)} fillOpacity={0.08} {...still} />
              ))}
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ChartCard
        title="How warm it was"
        note="Stacked bar chart. Share of hours in each temperature range."
        legend={BANDS.map(({ name }, i) => ({ label: name, color: BAND_COLORS[i] }))}
        columns={["City", ...BANDS.map(({ name }) => `${name} (%)`)]}
        rows={rows.bands.map((row) => [row.city, ...BANDS.map(({ name }) => (row as unknown as Record<string, number>)[name])])}
      >
        <div className="weather-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows.bands} layout="vertical" margin={margin} accessibilityLayer>
              <XAxis type="number" domain={[0, 100]} {...xAxis} tickFormatter={(value: number) => `${value}%`} />
              <YAxis type="category" dataKey="city" tickLine={false} axisLine={false} tick={tick} width={78} />
              <Tooltip
                cursor={barCursor}
                content={({ active, payload }) => {
                  const row = payload?.[0]?.payload as Record<string, number> | undefined;
                  if (!active || !row) return null;
                  return (
                    <ChartTooltip
                      title={String(row.city)}
                      rows={BANDS.map(({ name }, i) => ({ label: name, value: `${formatNumber(row[name])}%`, color: BAND_COLORS[i] }))}
                    />
                  );
                }}
              />
              {BANDS.map(({ name }, i) => (
                <Bar key={name} dataKey={name} stackId="band" fill={BAND_COLORS[i]} stroke="var(--surface)" strokeWidth={2} maxBarSize={34} {...still} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ChartCard
        title="Average humidity"
        note="Radial bar chart. A full circle is 100%."
        legend={rows.humidity.map(({ city, value, fill }) => ({ label: `${city} ${formatValue("humidity", value)}`, color: fill }))}
        columns={["City", "Average humidity (%)"]}
        rows={rows.humidity.map(({ city, value }) => [city, value])}
      >
        <div className="weather-chart">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart data={rows.humidity} innerRadius="30%" outerRadius="95%" startAngle={90} endAngle={-270} barSize={14} accessibilityLayer>
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} axisLine={false} />
              <Tooltip
                cursor={false}
                content={({ active, payload }) => {
                  const row = payload?.[0]?.payload as (typeof rows.humidity)[number] | undefined;
                  return active && row ? (
                    <ChartTooltip rows={[{ label: row.city, value: formatValue("humidity", row.value), color: row.fill }]} />
                  ) : null;
                }}
              />
              <RadialBar dataKey="value" cornerRadius={7} background={{ fill: "var(--grid)" }} {...still} />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ChartCard
        wide
        title="Where and when the rain fell"
        note="Treemap. Each box is one month in one city, sized by its rainfall."
        legend={legend}
        columns={["Month", ...cities.map((city) => `${city} (mm)`)]}
        rows={rainTree.length ? rows.rainMonths.map((row) => [row.month, ...cityCells(row)]) : []}
      >
        <div className="weather-chart">
          <ResponsiveContainer width="100%" height="100%">
            <Treemap data={rainTree} dataKey="mm" nameKey="name" content={<TreeBox />} {...still}>
              <Tooltip
                content={({ active, payload }) => {
                  const box = payload?.[0]?.payload as { city?: City; month?: string; mm?: number } | undefined;
                  if (!active || !box?.city || box.mm === undefined) return null;
                  return (
                    <ChartTooltip
                      rows={[{ label: `${box.city}, ${box.month}`, value: formatValue("rain", box.mm), color: cityColor(box.city) }]}
                    />
                  );
                }}
              />
            </Treemap>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ChartCard
        wide
        title={`Daily temperature range in ${focus}`}
        note="Area chart. The band runs from each day's low to its high, and the line is the average."
        columns={["Day", "Low (°C)", "Average (°C)", "High (°C)"]}
        rows={rows.temperature.map(({ start, range, mean: average }) => [formatDay(start), range[0], average, range[1]])}
      >
        <div className="weather-chart">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={rows.temperature} margin={margin} accessibilityLayer>
              <CartesianGrid vertical={false} stroke="var(--grid)" />
              <XAxis dataKey="start" {...xAxis} tickFormatter={formatDay} />
              <YAxis {...yAxis} domain={["auto", "auto"]} />
              <Tooltip
                cursor={cursor}
                content={({ active, payload }) => {
                  const row = payload?.[0]?.payload as (typeof rows.temperature)[number] | undefined;
                  if (!active || !row) return null;
                  return (
                    <ChartTooltip
                      title={formatDay(row.start)}
                      rows={[
                        { label: "high", value: formatValue("temperature", row.range[1]) },
                        { label: "average", value: formatValue("temperature", row.mean) },
                        { label: "low", value: formatValue("temperature", row.range[0]) },
                      ]}
                    />
                  );
                }}
              />
              <Area dataKey="range" stroke="none" fill={cityColor(focus)} fillOpacity={0.28} activeDot={false} {...still} />
              <Line dataKey="mean" stroke={cityColor(focus)} strokeWidth={2} dot={rows.temperature.length === 1} {...still} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ChartCard
        wide
        title={`${label} by month and hour in ${focus}`}
        note="Heatmap. Average for each hour of the day."
        columns={["Month and hour", `${label} (${MEASURES[measure].unit})`]}
        rows={rows.heat.map(({ month, clock, value }) => [`${MONTHS[month]}, ${formatClock(clock)}`, value])}
      >
        <HeatmapChart cells={rows.heat} measure={measure} />
      </ChartCard>

      <ChartCard
        title={`Spread of ${label.toLowerCase()} in ${focus}`}
        note={
          isRain || measure === "solar"
            ? `Histogram. Hours at each level, leaving out hours with no ${isRain ? "rain" : "sun"}.`
            : "Histogram. Hours at each level."
        }
        columns={[`${label} (${MEASURES[measure].unit})`, "Hours"]}
        rows={rows.bins.map(({ low, high, hours }) => [`${low}–${high}`, hours])}
      >
        <div className="weather-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows.bins} margin={margin} barCategoryGap={1} accessibilityLayer>
              <CartesianGrid vertical={false} stroke="var(--grid)" />
              <XAxis dataKey="low" {...xAxis} />
              <YAxis {...yAxis} />
              <Tooltip
                cursor={barCursor}
                content={({ active, payload }) => {
                  const bin = payload?.[0]?.payload as (typeof rows.bins)[number] | undefined;
                  if (!active || !bin) return null;
                  return (
                    <ChartTooltip rows={[{ label: `at ${bin.low}–${formatValue(measure, bin.high)}`, value: `${formatNumber(bin.hours)} hours` }]} />
                  );
                }}
              />
              <Bar dataKey="hours" fill={cityColor(focus)} radius={[3, 3, 0, 0]} {...still} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ChartCard
        title={`Temperature and humidity in ${focus}`}
        note="Scatter chart. Each dot is one day's averages."
        columns={["Day", "Temperature (°C)", "Humidity (%)"]}
        rows={rows.pairs.map((row) => [formatDay(row.start), row.temperature, row.humidity])}
      >
        <div className="weather-chart">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={margin} accessibilityLayer>
              <CartesianGrid stroke="var(--grid)" />
              <XAxis type="number" dataKey="temperature" {...xAxis} domain={["auto", "auto"]} tickFormatter={(value: number) => `${formatNumber(value)} °C`} />
              <YAxis type="number" dataKey="humidity" {...yAxis} domain={["auto", "auto"]} tickFormatter={(value: number) => `${formatNumber(value)}%`} />
              <Tooltip
                cursor={cursor}
                content={({ active, payload }) => {
                  const dot = payload?.[0]?.payload as (typeof rows.pairs)[number] | undefined;
                  if (!active || !dot) return null;
                  return (
                    <ChartTooltip
                      title={formatDay(dot.start)}
                      rows={[
                        { label: "temperature", value: formatValue("temperature", dot.temperature) },
                        { label: "humidity", value: formatValue("humidity", dot.humidity) },
                      ]}
                    />
                  );
                }}
              />
              <Scatter data={rows.pairs} fill={cityColor(focus)} fillOpacity={0.75} stroke="var(--surface)" {...still} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ChartCard
        wide
        title={`Rainfall by season in ${focus}`}
        note="Donut chart. Share of the rain in this period."
        legend={rows.seasons.map(({ name, mm, fill }) => ({ label: `${name}: ${formatValue("rain", mm)}`, color: fill }))}
        columns={["Season", "Rainfall (mm)"]}
        rows={seasonTotal > 0 ? rows.seasons.map(({ name, mm }) => [name, mm]) : []}
      >
        <div className="weather-chart donut">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart accessibilityLayer>
              <Tooltip
                content={({ active, payload }) => {
                  const season = payload?.[0]?.payload as (typeof rows.seasons)[number] | undefined;
                  if (!active || !season) return null;
                  return (
                    <ChartTooltip
                      rows={[
                        {
                          label: `${season.name}, ${formatNumber((season.mm / seasonTotal) * 100)}%`,
                          value: formatValue("rain", season.mm),
                          color: season.fill,
                        },
                      ]}
                    />
                  );
                }}
              />
              <Pie data={rows.seasons} dataKey="mm" nameKey="name" innerRadius="62%" outerRadius="95%" stroke="var(--surface)" strokeWidth={2} {...still}>
                {rows.seasons.map(({ name, fill }) => (
                  <Cell key={name} fill={fill} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <p className="donut-total">
            <strong>{formatValue("rain", seasonTotal)}</strong>
            <span className="note">in total</span>
          </p>
        </div>
      </ChartCard>
    </div>
  );

}

/** The main line chart. Its slider zooms in, and the zoom can be applied to every chart. */
function TimeChart({ rows, view, hourly, onRange }: {
  rows: ReturnType<typeof timeline>;
  view: View;
  hourly: boolean;
  onRange: Props["onRange"];
}) {
  const { cities, measure } = view;
  const [zoom, setZoom] = useState<{ startIndex: number; endIndex: number } | null>(null);
  const format = hourly ? formatDayTime : formatDay;
  const zoomed = zoom && (zoom.startIndex > 0 || zoom.endIndex < rows.length - 1);
  const range = zoomed ? { from: rows[zoom.startIndex].start, to: rows[zoom.endIndex].end } : null;
  const { label } = MEASURES[measure];
  const kind = measure === "rain" ? "total" : "average";

  return (
    <ChartCard
      wide
      title={`${label} over time`}
      note={`Line chart. ${hourly ? "Every hour" : `The ${kind} for each day`}. Drag the ends of the slider to zoom.`}
      legend={cities.map((city) => ({ label: city, color: cityColor(city) }))}
      columns={[hourly ? "Time" : "Day", ...cities.map((city) => `${city} (${MEASURES[measure].unit})`)]}
      rows={rows.map((row) => [format(row.start), ...cities.map((city) => row[city]!)])}
    >
      <div className="weather-chart tall">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={margin} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--grid)" />
            <XAxis dataKey="start" {...xAxis} tickFormatter={format} />
            <YAxis {...yAxis} domain={measure === "temperature" ? ["auto", "auto"] : [0, "auto"]} />
            <Tooltip
              cursor={cursor}
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as (typeof rows)[number] | undefined;
                if (!active || !row) return null;
                return (
                  <ChartTooltip
                    title={format(row.start)}
                    rows={cities.map((city) => ({ label: city, value: formatValue(measure, row[city]!), color: cityColor(city) }))}
                  />
                );
              }}
            />
            {cities.map((city) => (
              <Line key={city} dataKey={city} stroke={cityColor(city)} strokeWidth={2} dot={false} {...still} />
            ))}
            {rows.length > 2 && (
              <Brush
                dataKey="start"
                height={28}
                travellerWidth={12}
                stroke="var(--muted)"
                fill="var(--surface)"
                tickFormatter={format}
                onChange={({ startIndex, endIndex }) => setZoom({ startIndex, endIndex })}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
      {range && (
        <div className="actions">
          <button type="button" className="button" disabled={range.from === range.to} onClick={() => onRange(range)}>
            Use {format(range.from)} to {format(range.to)} for every chart
          </button>
        </div>
      )}
    </ChartCard>
  );
}

type Box = { depth: number; x: number; y: number; width: number; height: number; city?: City; month?: string };

function TreeBox({ depth, x, y, width, height, city, month }: Partial<Box>) {
  if (depth !== 2 || !city || !width || !height || x === undefined || y === undefined) return null;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx={3} fill={cityColor(city)} stroke="var(--surface)" strokeWidth={2} />
      {width > 38 && height > 24 && (
        <text x={x + 8} y={y + 18} fontSize={13} fill="#0b0b0b" stroke="none" pointerEvents="none">
          {month}
        </text>
      )}
    </g>
  );
}

