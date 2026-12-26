# Frontend projects

Personal projects built with React, Next.js and TypeScript, together in one app.

| Project | Page | What it shows |
| --- | --- | --- |
| [**Admin Dashboard**](#admin-dashboard) | `/admin` | Async thunks, REST API, Chart.js, search, filters, sorting, pagination |
| [**Bookshop**](#bookshop) | `/shop` | GraphQL queries and mutations, Apollo Client, cart, demo sign-in |
| [**Task Board**](#task-board) | `/tasks` | Server Components, Server Actions, dynamic routes, loading and error pages |
| [**Weather Charts**](#weather-charts) | `/weather` | Eleven linked charts, date ranges, an AI assistant that can change the charts |
| [**Energy Explorer**](#energy-explorer) | `/energy` | Interactive map, RTK Query, filters kept in the URL |
| [**Speech Practice**](#speech-practice) | `/speech` | Audio recording, live volume meter, progress charts |

![Admin Dashboard with sales charts](docs/screenshots/admin.png)

## Run it

Needs Node.js 22 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm test` | Runs the tests |
| `npm run lint` | Checks code style |
| `npm run typecheck` | Checks types |
| `npm run build` | Creates the production build |
| `npm run data` | Rebuilds the energy data from the source files |
| `npm run data:weather` | Downloads the weather data again |

## Folders

- `src/app`: one page per project, plus the home page
- `src/features`: each project's own components, logic, state and tests
- `src/components`: parts shared by every project, such as a typed `DataTable`
- `src/app/api`: the REST, GraphQL and chat APIs
- `src/projects.ts`: the list shown on the home page

To add a project, create `src/features/<name>` and `src/app/<name>/page.tsx`, then list it in `src/projects.ts`.

No project needs a database or an account. Data is either public or made up, and anything you save stays in your own browser.

## Admin Dashboard

- Redux Toolkit async thunks load orders from a REST API. Searching, filtering, sorting and paging happen on the server.
- Only the newest request counts: starting another one cancels the one before it.
- A new order status shows straight away, and goes back with a message if it can't be saved.
- `DataTable` is generic, so TypeScript checks that its columns, rows and sort keys match.
- Chart.js reads its colours from the page's theme. Choosing a status in the chart filters the table.

## Bookshop

![Bookshop with a grid of book covers](docs/screenshots/shop.png)

- The GraphQL API has queries, mutations, input checks and error codes. It works out prices itself and never trusts the browser's total.
- Apollo Client keeps a separate cached list for each search, and "Show more" adds to it.
- The cart is a Redux Toolkit slice, saved in local storage.
- Sign-in accepts only the demo account shown on the cart page. It shows how the interface works and isn't real security.
- Book pages are built ahead of time, with their own titles and a not-found page.

## Task Board

![Task Board with a form and a list of tasks](docs/screenshots/tasks.png)

- Server Components read the tasks, so the list needs no data-fetching code in the browser.
- Server Actions add, edit and delete tasks. They check every field and return messages for the form.
- Client Components are used only where they help, such as the status menu, which updates before the server replies.
- Tasks are kept in cookies in place of a database. All of that is in `src/features/tasks/lib/store.ts`, so it could be swapped for one.

## Energy Explorer

![Electricity generated in India by source since 1985](docs/screenshots/energy.png)

Uses Redux Toolkit (with RTK Query), Leaflet and Recharts.

- Filters live in a Redux slice and in the URL, so a filtered view can be shared. Memoised selectors work out the visible plants and totals once for the map, cards, chart and table.
- The map draws every plant on one canvas, which stays smooth where 1,589 separate SVG elements would not.
- `scripts/build-data.mjs` turns two large public CSV files into small JSON files, so the browser downloads about 165 KB instead of 21 MB.

**Data**

- **Power plants:** [Global Power Plant Database v1.3](https://github.com/wri/global-power-plant-database), World Resources Institute, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Last updated in early 2022, so newer plants are missing and solar and wind capacity are well below today's totals. Eleven garbled plant names were corrected, and fuel suffixes were tidied.
- **Electricity mix:** [Our World in Data energy dataset](https://github.com/owid/energy-data), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), based on Ember and the Energy Institute Statistical Review of World Energy.
- **Map tiles:** © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.

## Speech Practice

![Speech Practice with feedback on a sample talk](docs/screenshots/speech.png)

Uses MediaRecorder, the Web Audio API, Redux Toolkit and Recharts.

- The app never uploads recordings. Only the numbers from saved talks are kept, in local storage.
- Writing down speech automatically is optional and off at first, because browsers may send the audio to their own speech service. Without it, you can type what you said.
- Pace is compared with 120–160 words per minute, a commonly suggested range. Filler words are matched against a short English list, so treat the count as a guide.

## Weather Charts

![Weather Charts comparing four cities](docs/screenshots/weather.png)

Uses Recharts and the Claude API.

- One set of filters (dates and times, cities, measure) drives every chart. Each chart has a tooltip, a table view and a CSV download.
- The line chart's slider zooms in, and the zoomed period can be applied to every chart.
- Chart types: line, bar, stacked bar, area, scatter, histogram, heatmap, radar, radial bar, treemap and donut.

**Assistant**

The suggested questions are answered by plain code. Typed questions use Claude and need an API key from the [Claude Console](https://platform.claude.com/). Put it in `.env.local`, which Git ignores, then restart the app:

```
ANTHROPIC_API_KEY=your-key
```

Claude has two tools: one looks up figures in the data, the other changes the charts. Both check their input, and the answer streams to the page as it is written. Each typed question costs money, so set a spend limit in the Console before putting the site online. The built-in limit of 15 questions in 10 minutes per visitor is only a basic safeguard.

**Data**

[Weather data by Open-Meteo.com](https://open-meteo.com/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), based on ERA5 from the Copernicus Climate Change Service. These are weather model estimates, not weather station readings.
