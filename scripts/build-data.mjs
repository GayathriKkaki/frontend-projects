// Turns the two public CSV files into the small JSON files the app uses.
// Usage: npm run data   (downloads the source files into data-raw/ if they are missing)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const SOURCES = {
  plants: {
    file: "data-raw/global_power_plant_database.csv",
    url: "https://raw.githubusercontent.com/wri/global-power-plant-database/master/output_database/global_power_plant_database.csv",
  },
  mix: {
    file: "data-raw/owid-energy-data.csv",
    url: "https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-data.csv",
  },
};

const FUELS = ["Hydro", "Coal", "Wind", "Solar", "Nuclear", "Biomass", "Gas", "Oil"];

// A few names are garbled in the source. Each fix was checked against the plant's location.
const NAME_FIXES = {
  "VINDH_CHAL STPS": "VINDHYACHAL STPS",
  "R_GUNDEM STPS": "RAMAGUNDAM STPS",
  "R_GUNDEM - B": "RAMAGUNDAM - B",
  "K_GUDEM": "KOTHAGUDEM",
  "K_GUDEM NEW": "KOTHAGUDEM NEW",
  "K_KHEDA II": "KHAPERKHEDA II",
  "H_GANJ B": "HARDUAGANJ B",
  "F_BAD CCGT": "FARIDABAD CCGT",
  "N_SAGAR RBC": "NAGARJUNA SAGAR RBC",
  "N_SAGAR LBC": "NAGARJUNA SAGAR LBC",
  "PARSEN_S VALLE": "PARSEN'S VALLEY",
};

/** Fixes known names and turns "UKAI_Coal" into "UKAI (Coal)". */
function cleanName(raw) {
  const name = raw.trim();
  return NAME_FIXES[name] ?? name.replace(/_(Coal|Hydro|Oil|Gas)$/, " ($1)");
}

/** Minimal CSV parser that handles quoted fields, commas and line breaks. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) rows.push([...row, field]);
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
}

async function load({ file, url }) {
  if (!existsSync(file)) {
    mkdirSync("data-raw", { recursive: true });
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Could not download ${url}: ${res.status}`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return parseCsv(readFileSync(file, "utf8"));
}

const round = (value, digits) => Number(Number(value).toFixed(digits));

const plants = (await load(SOURCES.plants))
  .filter((r) => r.country === "IND")
  .map((r) => {
    if (!FUELS.includes(r.primary_fuel)) throw new Error(`Unknown fuel: ${r.primary_fuel}`);
    const plant = {
      id: r.gppd_idnr,
      name: cleanName(r.name),
      fuel: r.primary_fuel,
      mw: round(r.capacity_mw, 1),
      lat: round(r.latitude, 4),
      lng: round(r.longitude, 4),
    };
    if (r.owner) plant.owner = r.owner.trim();
    if (r.commissioning_year) plant.year = Math.round(Number(r.commissioning_year));
    return plant;
  })
  .sort((a, b) => b.mw - a.mw || a.name.localeCompare(b.name));

const mix = (await load(SOURCES.mix))
  .filter((r) => r.country === "India" && r.electricity_generation)
  .map((r) => {
    const row = {
      year: Number(r.year),
      Hydro: Number(r.hydro_electricity),
      Coal: Number(r.coal_electricity),
      Wind: Number(r.wind_electricity),
      Solar: Number(r.solar_electricity),
      Nuclear: Number(r.nuclear_electricity),
      // Biomass is reported here together with small amounts of other renewables.
      Biomass: Number(r.other_renewable_electricity),
      Gas: Number(r.gas_electricity),
      Oil: Number(r.oil_electricity),
    };
    const sum = FUELS.reduce((total, fuel) => total + row[fuel], 0);
    const reported = Number(r.electricity_generation);
    if (Math.abs(sum - reported) > reported * 0.01)
      console.warn(`${row.year}: sources add up to ${sum.toFixed(1)}, reported ${reported}`);
    return row;
  });

mkdirSync("public/data", { recursive: true });
mkdirSync("src/features/energy/data", { recursive: true });
writeFileSync("public/data/plants.json", JSON.stringify(plants));
writeFileSync("src/features/energy/data/mix.json", JSON.stringify(mix, null, 1));
console.log(`${plants.length} plants, ${mix.length} years (${mix[0].year}-${mix.at(-1).year})`);
