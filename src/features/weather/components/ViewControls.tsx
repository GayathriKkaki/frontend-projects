"use client";

import { useState } from "react";
import { cityColor } from "../lib/format";
import {
  CITIES, fromInputValue, LAST_HOUR, MEASURE_KEYS, MEASURES, PRESETS, toInputValue, type City, type Measure, type View,
} from "../lib/weather";

type Props = { view: View; onChange: (change: Partial<View>) => void };

export default function ViewControls({ view, onChange }: Props) {
  const { cities, focus, measure, from, to } = view;

  function toggleCity(city: City) {
    const next = cities.includes(city) ? cities.filter((name) => name !== city) : CITIES.filter((name) => name === city || cities.includes(name));
    if (next.length > 0) onChange({ cities: next });
  }

  return (
    <div className="filters weather-filters">
      <div role="group" aria-label="Quick date ranges" className="chips">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="chip"
            aria-pressed={from === preset.from && to === preset.to}
            onClick={() => onChange({ from: preset.from, to: preset.to })}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Starts afresh whenever the range changes somewhere else, such as a preset or the chat. */}
      <DateRange key={`${from}-${to}`} from={from} to={to} onChange={onChange} />

      <label className="field">
        Measure
        <select value={measure} onChange={(event) => onChange({ measure: event.target.value as Measure })}>
          {MEASURE_KEYS.map((key) => (
            <option key={key} value={key}>
              {MEASURES[key].label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        City for single-city charts
        <select value={focus} onChange={(event) => onChange({ focus: event.target.value as City })}>
          {CITIES.map((city) => (
            <option key={city}>{city}</option>
          ))}
        </select>
      </label>

      <fieldset className="fuel-filter">
        <legend>Compare cities</legend>
        {CITIES.map((city) => (
          <button
            key={city}
            type="button"
            className="chip"
            aria-pressed={cities.includes(city)}
            // One city always stays on, so the charts are never empty.
            disabled={cities.length === 1 && cities[0] === city}
            onClick={() => toggleCity(city)}
          >
            <span className="swatch" style={{ background: cityColor(city) }} aria-hidden="true" />
            {city}
          </button>
        ))}
      </fieldset>
    </div>
  );
}

function DateRange({ from, to, onChange }: { from: number; to: number; onChange: Props["onChange"] }) {
  // Holds what is typed until it makes a valid range, so half-finished dates don't disturb the charts.
  const [draft, setDraft] = useState({ from: toInputValue(from), to: toInputValue(to) });
  const start = fromInputValue(draft.from);
  const end = fromInputValue(draft.to);
  const problem =
    start === null || end === null
      ? "Choose dates and times in 2025."
      : start >= end
        ? "The start must be before the end."
        : null;
  const changed = start !== from || end !== to;

  const limits = { type: "datetime-local", step: 3600, min: toInputValue(0), max: toInputValue(LAST_HOUR) };
  return (
    <form
      className="date-range"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!problem) onChange({ from: start!, to: end! });
      }}
    >
      <label className="field">
        From
        <input {...limits} value={draft.from} aria-invalid={Boolean(problem)} onChange={(event) => setDraft({ ...draft, from: event.target.value })} />
      </label>
      <label className="field">
        To
        <input {...limits} value={draft.to} aria-invalid={Boolean(problem)} onChange={(event) => setDraft({ ...draft, to: event.target.value })} />
      </label>
      <button type="submit" className="button" disabled={Boolean(problem) || !changed}>
        Apply
      </button>
      <p className="field-error" role="status">
        {problem}
      </p>
    </form>
  );
}
