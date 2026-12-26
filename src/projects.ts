/** Every project on the home page. To add one, create its page in src/app and list it here. */
export const projects = [
  {
    href: "/admin",
    title: "Admin Dashboard",
    summary: "Sales charts and an order table with search, filters, sorting, pagination and editing.",
    tags: ["Redux Toolkit", "REST API", "Chart.js"],
  },
  {
    href: "/shop",
    title: "Bookshop",
    summary: "A shop front with search, a cart, sign-in and checkout, built on its own GraphQL API.",
    tags: ["GraphQL", "Apollo Client", "Redux Toolkit"],
  },
  {
    href: "/tasks",
    title: "Task Board",
    summary: "Add, edit, filter and delete tasks. Most of it runs on the server.",
    tags: ["Server Components", "Server Actions", "Dynamic routes"],
  },
  {
    href: "/energy",
    title: "Energy Explorer",
    summary: "A map and dashboard of 1,589 Indian power plants, with the country's electricity mix since 1985.",
    tags: ["Redux Toolkit", "Leaflet", "Recharts"],
  },
  {
    href: "/speech",
    title: "Speech Practice",
    summary: "Record a short talk, see your pace and filler words, and follow your progress over time.",
    tags: ["MediaRecorder", "Web Audio", "Recharts"],
  },
  {
    href: "/weather",
    title: "Weather Charts",
    summary: "Eleven linked charts of hourly weather in four Indian cities, with date pickers and an assistant that can change them.",
    tags: ["Recharts", "Claude API", "Streaming"],
  },
] as const;
