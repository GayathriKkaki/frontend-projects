"use client";

import { useState } from "react";
import { formatCount, formatMw } from "@/features/energy/lib/format";
import { fuelColor } from "@/features/energy/lib/fuels";
import type { Plant } from "@/features/energy/lib/types";
import { useAppDispatch } from "@/features/energy/store";
import { plantSelected } from "@/features/energy/store/selectionSlice";

const PAGE_SIZE = 10;

export default function PlantTable({ plants, ready }: { plants: Plant[]; ready: boolean }) {
  const dispatch = useAppDispatch();
  // The page belongs to one filter result, so a new result starts at page 0.
  const [position, setPosition] = useState({ plants, page: 0 });
  const page = position.plants === plants ? position.page : 0;
  const pageCount = Math.max(1, Math.ceil(plants.length / PAGE_SIZE));
  const start = page * PAGE_SIZE;
  const rows = plants.slice(start, start + PAGE_SIZE);

  if (!ready) return null;

  return (
    <div className="card">
      <h3>Plants, largest first</h3>
      {plants.length === 0 ? (
        <p className="message">No plants match these filters. Try clearing one of them.</p>
      ) : (
        <>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Power plants">
            <table>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Fuel</th>
                  <th scope="col" className="number">
                    Capacity
                  </th>
                  <th scope="col">Commissioned</th>
                  <th scope="col">
                    <span className="visually-hidden">Map</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((plant) => (
                  <tr key={plant.id}>
                    <th scope="row">{plant.name}</th>
                    <td>
                      <span className="swatch" style={{ background: fuelColor(plant.fuel) }} aria-hidden="true" />{" "}
                      {plant.fuel}
                    </td>
                    <td className="number">{formatMw(plant.mw)}</td>
                    <td>{plant.year ?? "Not recorded"}</td>
                    <td>
                      <button
                        type="button"
                        className="link-button"
                        aria-label={`Show ${plant.name} on the map`}
                        onClick={() => dispatch(plantSelected(plant.id))}
                      >
                        Show on map
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <nav className="pager" aria-label="Plant table pages">
            <button
              type="button"
              className="button"
              disabled={page === 0}
              onClick={() => setPosition({ plants, page: page - 1 })}
            >
              Previous
            </button>
            <span>
              {formatCount(start + 1)}–{formatCount(start + rows.length)} of {formatCount(plants.length)}
            </span>
            <button
              type="button"
              className="button"
              disabled={page >= pageCount - 1}
              onClick={() => setPosition({ plants, page: page + 1 })}
            >
              Next
            </button>
          </nav>
        </>
      )}
    </div>
  );
}
