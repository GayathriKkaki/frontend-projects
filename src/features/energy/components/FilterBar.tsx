"use client";

import type { ChangeEvent } from "react";
import { FUELS, fuelColor } from "@/features/energy/lib/fuels";
import { selectFilters, useAppDispatch, useAppSelector } from "@/features/energy/store";
import {
  filtersCleared,
  fuelToggled,
  maxMwChanged,
  minMwChanged,
  queryChanged,
} from "@/features/energy/store/filtersSlice";

function readMw(event: ChangeEvent<HTMLInputElement>): number | null {
  const { value, valueAsNumber } = event.target;
  return value === "" || Number.isNaN(valueAsNumber) || valueAsNumber < 0 ? null : valueAsNumber;
}

export default function FilterBar() {
  const dispatch = useAppDispatch();
  const { fuels, minMw, maxMw, query } = useAppSelector(selectFilters);
  const active = fuels.length > 0 || minMw !== null || maxMw !== null || query !== "";
  const badRange = minMw !== null && maxMw !== null && minMw > maxMw;

  return (
    <form className="filters" role="search" aria-label="Filter power plants" onSubmit={(e) => e.preventDefault()}>
      <fieldset className="fuel-filter">
        <legend>Fuel</legend>
        {FUELS.map((fuel) => (
          <button
            key={fuel}
            type="button"
            className="chip"
            aria-pressed={fuels.includes(fuel)}
            onClick={() => dispatch(fuelToggled(fuel))}
          >
            <span className="swatch" style={{ background: fuelColor(fuel) }} aria-hidden="true" />
            {fuel}
          </button>
        ))}
      </fieldset>

      <label className="field field-search">
        Plant name
        <input
          type="search"
          value={query}
          maxLength={100}
          placeholder="For example, Mundra"
          onChange={(e) => dispatch(queryChanged(e.target.value))}
        />
      </label>
      <label className="field">
        Min capacity (MW)
        <input
          type="number"
          min={0}
          step="any"
          inputMode="decimal"
          value={minMw ?? ""}
          aria-invalid={badRange}
          aria-describedby={badRange ? "range-error" : undefined}
          onChange={(e) => dispatch(minMwChanged(readMw(e)))}
        />
      </label>
      <label className="field">
        Max capacity (MW)
        <input
          type="number"
          min={0}
          step="any"
          inputMode="decimal"
          value={maxMw ?? ""}
          aria-invalid={badRange}
          aria-describedby={badRange ? "range-error" : undefined}
          onChange={(e) => dispatch(maxMwChanged(readMw(e)))}
        />
      </label>
      <button type="button" className="button" disabled={!active} onClick={() => dispatch(filtersCleared())}>
        Clear filters
      </button>
      {badRange && (
        <p id="range-error" className="field-error" role="alert">
          The minimum capacity is higher than the maximum.
        </p>
      )}
    </form>
  );
}
