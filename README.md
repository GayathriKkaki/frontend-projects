# Frontend projects

Personal projects by Gayathri Kaki, together in one Next.js app. Everything on screen is a React component, written in TypeScript. There is no separate backend or database: the data comes from APIs inside this same app.

![Home page with a card for each project](docs/screenshots/home.png)

| Project | Page | What it shows |
| --- | --- | --- |
| [Admin Dashboard](#admin-dashboard) | `/admin` | REST API, Redux Toolkit, Chart.js, search, filters, sorting, pagination |
| [Bookshop](#bookshop) | `/shop` | GraphQL, Apollo Client, cart, sign-in, checkout |
| [Task Board](#task-board) | `/tasks` | Server Components, Server Actions, dynamic routes |
| [Energy Explorer](#energy-explorer) | `/energy` | Interactive map, RTK Query, filters kept in the URL |
| [Speech Practice](#speech-practice) | `/speech` | Camera and microphone recording, transcripts, scores |
| [Weather Charts](#weather-charts) | `/weather` | Eleven linked charts and a chat assistant |
| [Video Streaming](#video-streaming) | `/videos` | A YouTube-like site: adaptive streaming, captions, search, resume |
| [Chat Messenger](#chat-messenger) | `/messages` | A WhatsApp-like chat: delivery ticks, typing notices, offline queue |
| [Product Catalogue](#product-catalogue) | `/catalogue` | Large-scale e-commerce: 20,000 products, virtual scrolling, filter counts |
| [Team Workspaces](#team-workspaces) | `/workspaces` | Multi-tenant architecture: separate data, roles, themes and features |
| [Offline Notes](#offline-notes) | `/notes` | Offline-first PWA: service worker, IndexedDB, sync, conflicts |
| [Rendering Lab](#rendering-lab) | `/rendering` | How browsers draw pages, with live measurements |
| [Architecture Decisions](#architecture-decisions) | `/decisions` | Trade-offs between common architecture choices |

**Contents:** [Run it](#run-it) · [How it fits together](#how-it-fits-together) · [Home page](#home-page) · [Login and logout](#login-and-logout) · [Projects](#admin-dashboard) · [APIs](#apis) · [Where data comes from](#where-data-comes-from) · [What is saved](#what-is-saved-and-where) · [Tests](#tests) · [Add a project](#add-a-project) · [Problems and fixes](#problems-and-fixes) · [Limits](#limits)

## Run it

You need **Node.js 22**. With [nvm](https://github.com/nvm-sh/nvm), `nvm use` picks it from `.nvmrc`.

```bash
nvm use
npm install
npm run dev
```

Open http://localhost:3000 and log in with any name and any password.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app for development |
| `npm run build`, then `npm start` | Builds the production version, then runs it |
| `npm test` | Runs the tests |
| `npm run lint` | Checks code style |
| `npm run typecheck` | Checks types |
| `npm run data` | Rebuilds the energy data, downloading the source files if needed |
| `npm run data:weather` | Downloads the weather data again |
| `npm run data:videos` | Draws and encodes the video clips again. Needs a Mac with Apple's Command Line Tools |

One setting is optional: `ANTHROPIC_API_KEY`, which turns on [typed questions in the weather chat](#weather-charts).

## How it fits together

| Tool | Used for |
| --- | --- |
| Next.js 16 (App Router) | Pages, APIs, login redirects |
| React 19 | Every component |
| TypeScript | Types throughout |
| Redux Toolkit, RTK Query | State and data loading in Admin, Energy, Speech, Messenger, Catalogue and the Bookshop cart |
| Apollo Client, GraphQL | Bookshop |
| Recharts, Chart.js, Leaflet | Charts and the map |
| Claude API | Typed questions in the weather chat |
| Media Source, Service Worker, IndexedDB, Web Workers | Browser features used directly, without extra libraries |
| Jest, Testing Library | Tests |

```
src/
  app/            One folder per page
    api/          The APIs
    login/        The login page
    globals.css   All styles, including both themes and the animations
  components/     Shared components and hooks: header, theme button, table, home page drawings, virtual scrolling
  features/       One folder per project, with its components, logic, state, data and tests
    auth/         Login and logout
  projects.ts     The list on the home page
  proxy.ts        Sends visitors who haven't logged in to the login page
public/           Video clips, and the service worker and icons for Offline Notes
scripts/          Rebuild the saved data and video clips
docs/screenshots/ The pictures in this file
```

A typical graph gets its data like this:

```
saved JSON or made-up data → API in src/app/api → fetch in a React component → chart
```

**Server or browser?** Components run on the server unless their file starts with `"use client"`. Charts, forms, recording and anything else interactive use `"use client"`.

## Home page

- The whole of each card is clickable, not only its title.
- Each project has its own colour and drawing. The drawings are small SVGs in `ProjectPreview.tsx`, and no animation library is used.
- Cards arrive one after another. Hovering lifts a card and moves its drawing.
- Opening a project glides its title into the page heading, using React's `ViewTransition`. Browsers without support open the page normally.
- Dark and light themes are on every page, and the choice is remembered.
- Animations are off for people who ask their device for reduced motion.

## Login and logout

![Login page with three sample users](docs/screenshots/login.png)

This is a **sample login, not real security**. Any name and password work.

1. `src/proxy.ts` checks each page request. Without a login, it redirects to `/login` and remembers the page you wanted.
2. The form sends what you typed to `POST /api/auth/login`.
3. The API finds a sample user by email, or makes you a guest with the name you typed. It never stores or logs the password.
4. It saves your login name in the `demo-user` cookie for 7 days, and you go to the page you wanted.
5. **Log out**, at the top of every page, calls `POST /api/auth/logout`, which deletes the cookie.

| Sample user | Email | Role |
| --- | --- | --- |
| Asha Demo | `asha@example.com` | Admin |
| Ravi Demo | `ravi@example.com` | Editor |
| Meera Demo | `meera@example.com` | Viewer |

The role is only shown next to the name. It doesn't change what anyone can do. The Bookshop has [its own separate sign-in](#bookshop).

## Admin Dashboard

![Admin Dashboard with sales charts](docs/screenshots/admin.png)

Sales charts and a table of 240 made-up orders.

- The server does the searching, filtering, sorting and paging, ten orders at a time.
- Starting a new search cancels the previous one, so old results never replace newer ones.
- A changed order status shows straight away, and goes back with a message if it can't be saved.
- Choosing a status in the chart filters the table.
- The table is the shared `DataTable`, whose types check that columns, rows and sort keys match.

## Bookshop

![Bookshop with a grid of book covers](docs/screenshots/shop.png)

A shop with search, categories, book pages, a cart and checkout.

- All book data comes from a GraphQL API with queries, mutations, input checks and error codes.
- The server works out prices itself and never trusts the browser's total.
- "Show more" adds to the list, and each search is cached separately.
- The cart is a Redux slice, saved in the browser.
- Ordering needs a second sign-in, on the cart page. It accepts only the demo account, which a button fills in, to show how a failed sign-in is handled. No order is really placed.

## Task Board

![Task Board with a form and a list of tasks](docs/screenshots/tasks.png)

Add, edit, filter and delete tasks with due dates.

- Server Components read the tasks, so the list needs no data loading in the browser.
- Server Actions save changes and check every field. The form also works before the page's JavaScript has loaded.
- The status menu updates before the server replies.
- Tasks are kept in cookies in place of a database. All of that is in `src/features/tasks/lib/store.ts`, so it could be swapped for one.

## Energy Explorer

![Energy Explorer with a map of power plants](docs/screenshots/energy.png)

A map, chart and table of 1,589 Indian power plants, and India's electricity by source since 1985.

- Filters for fuel, capacity and name change the map, totals, chart and table together.
- The filters are also in the URL, so a filtered view can be shared.
- The map draws every plant on one canvas, which stays smooth with this many points.
- The electricity chart switches between amounts (TWh) and shares.

## Speech Practice

![Speech Practice with scores and a transcript](docs/screenshots/speech.png)

Record a talk of up to three minutes, then see its transcript and scores.

1. Choose a topic. Tick **Record video too** to use your camera.
2. Record. If **Write down what I say** is on, your words appear as you speak.
3. Play it back, correct the transcript, and press **Submit for scoring**.
4. See your scores and transcript, with filler words highlighted. The talk joins your progress charts, where **View** opens it again.

No microphone? **Try a sample** shows a scored talk, and **Fill with sample talks** fills the progress charts.

| Score | What it checks |
| --- | --- |
| Verbal | Filler words, word variety, repeated words |
| Vocal | Pace (120–160 words a minute is ideal), volume, pauses, longest pause, pitch range |
| Transcript | Length, linking words, sentence length |

Each check gets 0 to 100. A score is the average of its checks, and the overall score is the average of the three. The rules are in `src/features/speech/lib/score.ts`.

- The scores come from fixed rules, not AI. They are a guide for practice, and don't judge your ideas.
- The video isn't scored.
- If no voice is heard, the vocal score uses pace only. If the transcript has no full stops, sentence length is skipped.

**Privacy:** recordings are never uploaded by the app, and are gone when the tab closes. "Write down what I say" is on at first, and uses the browser's own speech service, which may send the voice to its maker, such as Google. Turn it off to type the words yourself.

## Weather Charts

![Weather Charts with the chat assistant open](docs/screenshots/weather.png)

Every hour of 2025 in Bengaluru, Delhi, Mumbai and Chennai.

- One set of filters (dates, cities, measure) drives every chart.
- Chart types: line, bar, stacked bar, area, scatter, histogram, heatmap, radar, radial bar, treemap and donut.
- Each chart has a tooltip, a table view and a CSV download.

### Chat assistant

Open it from the blue banner above the charts or the button in the corner. It answers questions and changes the charts to match. It has two parts:

| | Suggested questions | Typed questions |
| --- | --- | --- |
| Answered by | Plain code, from the data | Claude, an AI model |
| Works without a key | Yes | No |
| Cost | Free | Each question costs money |

To turn on typed questions, get an API key from the [Claude Console](https://platform.claude.com/), put it in a file named `.env.local`, and restart the app. Git ignores this file.

```
ANTHROPIC_API_KEY=your-key
```

Claude can use two tools: one looks up figures in the data, the other changes the charts. Its answer appears as it is written. Each visitor can ask 15 typed questions in 10 minutes, but that is only a basic safeguard, so set a spend limit in the Console before putting the site online.

## Video Streaming

![A video playing, with the quality of each piece shown below it](docs/screenshots/videos.png)

A video site with search, categories, "Up next", likes and comments, and its own streaming player.

- Each clip is cut into two-second pieces at three qualities. The player downloads about six seconds ahead, using the browser's Media Source feature.
- It measures the speed of each download, then picks the best quality that fits. The panel under the video shows the choice for every piece.
- **Try a connection** slows the downloads, so you can watch the quality drop.
- Videos carry on where you stopped, and have captions.
- Browsers without Media Source, such as Safari on iPhone, are given an HLS playlist to play instead. This path hasn't been tested on a real iPhone.

The rules for choosing quality are in `src/features/videos/lib/streaming.ts`. The clips were drawn in code by `scripts/build-videos.swift`, and nine sample videos share three clips.

## Chat Messenger

![A chat with delivery ticks and a message waiting to be sent](docs/screenshots/messages.png)

Four chats with made-up people who reply automatically.

- Messages show straight away, then move from waiting to sent, delivered and read. A status never goes backwards, even if updates arrive out of order.
- **Go offline** and keep writing. Messages wait, even if you reload, and go out in order when you reconnect. Each has an ID, so none is delivered twice.
- Scrolling up loads older messages 30 at a time without losing your place.
- Each chat keeps its own draft and unread count.

The app talks to a small `Transport` interface in `src/features/messages/lib/transport.ts`. A demo version plays the server here, and a WebSocket version could replace it.

## Product Catalogue

![Product Catalogue with filters and a grid of products](docs/screenshots/catalogue.png)

Browsing 20,000 products. The Bookshop covers the cart and checkout, and this one covers scale.

- Only the products in view are on the page, about 20 at a time, but the scrollbar covers every result. You can jump anywhere, and only the pages you land on are downloaded.
- Every filter shows how many products it would leave.
- The filters live only in the URL, so links and the Back button work.
- Pages of results are cached and shared, then forgotten a minute after they leave the screen.
- The code for comparing products downloads only when someone compares.

## Team Workspaces

![A workspace with its own colour, words and currency](docs/screenshots/workspaces.png)

One app used by three made-up organisations (tenants).

- Each has its own colour, words, currency, date style and features. All of that is data, so adding a tenant needs no new components.
- All records share one table, but the only way to read it needs a tenant first, so no page can forget to filter.
- Every page, action and API request passes one access check, `openWorkspace` in `src/features/workspaces/server/access.ts`.
- A person can have a different role in each tenant. Amounts a viewer may not see are never sent to their browser.
- **Ask the API** requests every tenant's records, and shows the server refusing the ones you don't belong to.

Switching person is part of the demo, and is separate from the login.

## Offline Notes

![A note changed in two places, with a choice of what to keep](docs/screenshots/notes.png)

A notes app that you can install, and that opens and works without a connection.

- Notes are saved in the browser first (IndexedDB), then synced. The screen never waits for the network.
- A service worker saves the page itself. It controls only `/notes`, and always tries the network first, so you don't get an old version while online.
- If a note changed in two places, nothing is overwritten. You see both and choose one, or keep both. **Edit on another device** lets you try it.

To test it, open `/notes` once, wait for "This page also opens without a connection", then turn off your network and reload. With no database here, the "server" is a second copy in the same browser. The sync rules are in `src/features/notes/lib/notes.ts`.

## Rendering Lab

![Freezes measured for heavy work done three ways](docs/screenshots/rendering.png)

Experiments that run and are measured in your own browser.

| Experiment | What it compares |
| --- | --- |
| What a frame costs | Which steps repeat when `width`, `background-color`, `transform` or `opacity` changes |
| Heavy work | Doing it all at once, in short turns, or in a Web Worker |
| Reading and writing layout | Mixing reads and writes, or doing all the reads first |
| Long lists | 10,000 rows: all of them, with `content-visibility`, or only those in view |

Results depend on the device, so compare them with each other rather than with someone else's.

## Architecture Decisions

![Options for rendering pages, ranked by what matters](docs/screenshots/decisions.png)

Five common choices: where to render pages, where to keep state, how to get live updates, what kind of API to use, and how to split a large app.

- Move the sliders to say what matters, and the options are ranked again.
- It also finds the smallest change that would give a different winner, which shows how firm the answer is.
- Each choice says what this site does.
- **Copy decision record** gives a short Markdown document to keep beside your code.

The scores are judgement calls, not measurements. Change them in `src/features/decisions/lib/decisions.ts`.

## APIs

All of these are Next.js Route Handlers in `src/app/api`. They don't check the login. The workspace API does check the person chosen on that page.

| Method and path | What it does | Data |
| --- | --- | --- |
| `POST /api/auth/login` | Logs in. Send `{ "login": "…", "password": "…" }` | Made up |
| `POST /api/auth/logout` | Logs out | – |
| `GET /api/auth/me` | The current user, or a 401 error | Made up |
| `GET /api/auth/users` | The sample users on the login page | Made up |
| `GET /api/admin/summary` | Totals for the sales charts | Made up |
| `GET /api/admin/orders` | One page of orders. Options: `search`, `status`, `sort`, `descending`, `page` | Made up |
| `PATCH /api/admin/orders/[id]` | Changes a status. Send `{ "status": "shipped" }` | Made up |
| `POST /api/graphql` | Books, sign-in and orders for the Bookshop | Made up |
| `GET /api/energy/plants` | Power plants for the map | Real, saved |
| `GET /api/energy/mix` | Electricity by year and fuel | Real, saved |
| `GET /api/weather` | Hourly weather for the charts | Real, saved |
| `POST /api/weather-chat` | Typed chat questions | Claude |
| `GET /api/speech/sample-talks` | Four sample talks for the progress charts | Made up |
| `GET /api/catalogue` | One page of products. Options: `q`, `category`, `brand`, `max`, `stock`, `sort`, `page` | Made up |
| `GET /api/catalogue/facets` | How many products each filter would leave. Same options, without `page` | Made up |
| `GET /api/workspaces/[tenant]/records` | A tenant's records, or a 403 error for people who aren't members | Made up |

Try one while the app is running:

```bash
curl "http://localhost:3000/api/admin/orders?status=pending&sort=total"
```

The Task Board uses Server Actions instead of an API, and so do approvals in Team Workspaces. Chat Messenger and Offline Notes send nothing to a server.

## Where data comes from

The orders, customers, books, users, sample talks, videos, chats, products and workspaces are **made up**. The energy and weather figures are **real public data**, saved as JSON in this project, so the graphs don't call an outside service. Only the map's background pictures come from the internet.

- **Power plants:** [Global Power Plant Database v1.3](https://github.com/wri/global-power-plant-database), World Resources Institute, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Last updated in early 2022, so newer plants are missing, and solar and wind capacity are well below today's totals. Eleven garbled plant names were corrected, and fuel suffixes were tidied.
- **Electricity mix:** [Our World in Data energy dataset](https://github.com/owid/energy-data), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), based on Ember and the Energy Institute Statistical Review of World Energy.
- **Weather:** [Weather data by Open-Meteo.com](https://open-meteo.com/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), based on ERA5 from the Copernicus Climate Change Service. These are weather model estimates, not weather station readings.
- **Map tiles:** © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.

## What is saved, and where

Everything is saved in the visitor's own browser.

| What | Where | Until |
| --- | --- | --- |
| Login name | Cookie | 7 days, or logging out |
| Tasks | Cookies | 90 days |
| Changed order statuses | Cookie | The browser closes |
| Bookshop sign-in | Cookie | The browser closes, or signing out |
| Workspace person and approvals | Cookies | 30 days |
| Cart, theme | Local storage | Cleared |
| Video progress, likes, comments | Local storage | Cleared. Comments and likes can be removed on the page |
| New chat messages, newest 300 | Local storage | Cleared |
| Decision sliders | Local storage | Cleared, or reset on the page |
| Notes | IndexedDB | Deleted on the page |
| The Offline Notes page, for opening offline | Service worker cache | Cleared, or opening `/notes` after logging out |
| Submitted talks: transcript, figures and voice measurements, newest 50 | Local storage | Deleted on the page |

Logging out removes only the login. The rest stays, so people who share a browser also share it.

## Tests

`npm test` runs the tests, which sit in a `__tests__` folder inside each feature. They cover filters, order queries, the GraphQL API, the cart, task forms, speech scoring, voice measurements, weather figures, the weather chat, the login rules, video quality choices, message delivery, catalogue filters, workspace access, note syncing and decision scoring.

## Add a project

1. Create `src/features/<name>` for its components and logic.
2. Create `src/app/<name>/page.tsx`, with `ProjectHeader` at the top. That adds the title, theme button and Log out.
3. If it needs data, add `src/app/api/<name>/route.ts`.
4. List it in `src/projects.ts` with a colour.
5. Draw it in `src/components/ProjectPreview.tsx`. The type check fails until you do.

The title must be the same in `projects.ts` and `ProjectHeader`, or it won't glide between the pages.

This Next.js version differs from older ones. Its own guides are in `node_modules/next/dist/docs`.

## Problems and fixes

| Problem | Fix |
| --- | --- |
| `availableParallelism is not a function` | Node.js is too old. Run `nvm use`, then `npm run dev`. To keep it for new terminals, run `nvm alias default 22`. |
| `Another next dev server is already running` | Use the one that is open, at the address in the message, or stop it first. |
| Camera or microphone is blocked | Allow it in the browser's site settings. Browsers allow them only on `localhost` or `https` addresses. |
| The transcript stays empty | Not every browser can write down speech. Type the words instead. |
| Typed chat questions are missing | Add `ANTHROPIC_API_KEY` to `.env.local`, then restart. |
| `npm run data:videos` fails with "SDK is not supported by the compiler" | Apple's Command Line Tools are out of step. Reinstall them. The clips are already in the project, so this is only needed to change them. |
| Type errors that mention `.next` | Generated files are out of date. Run `npm run build`, then check again. |

## Limits

- The login is a demo. A real one needs checked passwords, secure sessions, and APIs that check who is asking.
- There is no database, so nothing follows a visitor to another browser or device.
- The energy and weather data are fixed copies and don't update by themselves.
