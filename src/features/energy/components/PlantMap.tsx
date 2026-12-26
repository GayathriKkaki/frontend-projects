"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { formatMw } from "@/features/energy/lib/format";
import { FUELS, fuelVar, type Fuel } from "@/features/energy/lib/fuels";
import type { Plant } from "@/features/energy/lib/types";
import { useAppDispatch, useAppSelector } from "@/features/energy/store";
import { plantSelected } from "@/features/energy/store/selectionSlice";

const INDIA: L.LatLngBoundsLiteral = [
  [7.5, 68],
  [35.5, 97.5],
];

/** Circle area grows with capacity, so the radius uses the square root. */
const radiusFor = (mw: number) => Math.min(20, Math.max(3.5, Math.sqrt(mw) * 0.28));

// Built with textContent because names and owners come from an outside dataset.
function popupContent(plant: Plant): HTMLElement {
  const root = document.createElement("div");
  const title = root.appendChild(document.createElement("strong"));
  title.textContent = plant.name;
  const lines = [
    `${plant.fuel} · ${formatMw(plant.mw)}`,
    plant.year && `Commissioned: ${plant.year}`,
    plant.owner && `Owner: ${plant.owner}`,
  ];
  for (const line of lines) {
    if (line) root.appendChild(document.createElement("div")).textContent = line;
  }
  return root;
}

function readColors() {
  const style = getComputedStyle(document.documentElement);
  return {
    surface: style.getPropertyValue("--surface").trim(),
    fuels: Object.fromEntries(
      FUELS.map((fuel) => [fuel, style.getPropertyValue(fuelVar(fuel)).trim()]),
    ) as Record<Fuel, string>,
  };
}

export default function PlantMap({ plants }: { plants: Plant[] }) {
  const dispatch = useAppDispatch();
  const selectedId = useAppSelector((state) => state.selection.plantId);
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markers = useRef(new Map<string, { marker: L.CircleMarker; plant: Plant }>());

  useEffect(() => {
    const map = L.map(container.current!, {
      // One canvas is much faster than 1,589 separate SVG elements.
      renderer: L.canvas({ tolerance: 6, padding: 0.3 }),
      minZoom: 4,
      maxZoom: 16,
      zoomSnap: 0.5,
      scrollWheelZoom: false,
    }).fitBounds(INDIA);
    // Scrolling the page shouldn't zoom the map until someone is using it.
    map.on("focus click", () => map.scrollWheelZoom.enable());
    map.on("blur", () => map.scrollWheelZoom.disable());
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current!;
    const current = markers.current;
    const colors = readColors();
    const layer = L.layerGroup();
    // Plants arrive largest first, so small ones are drawn on top and stay clickable.
    for (const plant of plants) {
      const marker = L.circleMarker([plant.lat, plant.lng], {
        radius: radiusFor(plant.mw),
        color: colors.surface,
        weight: 1,
        fillColor: colors.fuels[plant.fuel],
        fillOpacity: 0.85,
      })
        .bindPopup(() => popupContent(plant))
        .bindTooltip(() => popupContent(plant), { direction: "top" })
        .on("popupopen", () => dispatch(plantSelected(plant.id)))
        .on("popupclose", () => dispatch(plantSelected(null)));
      current.set(plant.id, { marker, plant });
      layer.addLayer(marker);
    }
    layer.addTo(map);

    const recolor = () => {
      const next = readColors();
      for (const { marker, plant } of current.values())
        marker.setStyle({ color: next.surface, fillColor: next.fuels[plant.fuel] });
    };
    const themeObserver = new MutationObserver(recolor);
    themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
    systemTheme.addEventListener("change", recolor);

    return () => {
      themeObserver.disconnect();
      systemTheme.removeEventListener("change", recolor);
      layer.remove();
      current.clear();
    };
  }, [plants, dispatch]);

  // Opens the plant chosen in the table.
  useEffect(() => {
    const entry = selectedId ? markers.current.get(selectedId) : undefined;
    const map = mapRef.current;
    if (!entry || !map || entry.marker.isPopupOpen()) return;
    map.setView(entry.marker.getLatLng(), Math.max(map.getZoom(), 9), { animate: false });
    entry.marker.openPopup();
    container.current?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <figure className="card map-card">
      <div ref={container} id="plant-map" className="map" role="region" aria-label="Map of power plants in India" />
      <figcaption className="note">
        Larger circles mean more capacity. Click a plant for details, or use the table below.
      </figcaption>
    </figure>
  );
}
