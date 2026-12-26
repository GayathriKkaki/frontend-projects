export const CATEGORIES = ["Fiction", "Science", "Cooking", "Travel"];

export type Book = {
  id: string;
  title: string;
  author: string;
  category: string;
  /** In rupees */
  price: number;
  pages: number;
  description: string;
};

// Every book and author here is made up.
const rows: [title: string, author: string, category: string, price: number, pages: number, description: string][] = [
  ["The Lighthouse Ledger", "Mira Anand", "Fiction", 399, 312, "A keeper's account book turns out to record something stranger than ships."],
  ["Monsoon Letters", "Dev Raghavan", "Fiction", 349, 268, "Two strangers swap letters through a gap in a flooded post office wall."],
  ["The Clockmaker's Third Son", "Ira Bose", "Fiction", 449, 384, "A family of clockmakers argues over the one clock that never told the right time."],
  ["Paper Boats at Midnight", "Kabir Menon", "Fiction", 299, 224, "Six linked stories set along one river on one night."],
  ["The Quiet Platform", "Leela Thomas", "Fiction", 379, 290, "A station master looks after a railway stop that has been removed from the timetable."],
  ["How Bridges Stand", "Arun Pillai", "Science", 599, 256, "The forces inside bridges, explained with string, paper and coins."],
  ["A Field Guide to Clouds", "Nisha Verma", "Science", 499, 192, "How to name what you see overhead and what it says about tomorrow."],
  ["The Sleeping Brain", "Rohan Desai", "Science", 549, 320, "What happens in your head each night, and why it matters in the morning."],
  ["Small Machines", "Tara Iyer", "Science", 649, 278, "From wristwatches to insulin pumps, the hidden parts that keep time and lives."],
  ["Counting the Stars", "Vikram Shah", "Science", 529, 304, "How people measured the sky long before they could travel in it."],
  ["One Pot, Seven Days", "Sana Qureshi", "Cooking", 699, 176, "A week of dinners that leave you with one thing to wash."],
  ["The Pickle Shelf", "Gita Nair", "Cooking", 459, 144, "Forty pickles and preserves, sorted by how long you are willing to wait."],
  ["Bread Before Breakfast", "Omar Sheikh", "Cooking", 749, 208, "Loaves and flatbreads you can start the night before."],
  ["Spice by Spice", "Anjali Rao", "Cooking", 799, 240, "Twelve spices, and what each one does when you cook it alone."],
  ["Slow Trains South", "Farah Khan", "Travel", 429, 288, "Three thousand kilometres in the cheapest seats and the best company."],
  ["Hill Roads", "Tenzin Dorji", "Travel", 479, 232, "Walking between villages where the bus only comes on Tuesdays."],
  ["Island Time", "Maya D'Souza", "Travel", 519, 260, "A year on ferries, and what the tide tables leave out."],
  ["The Desert in Winter", "Yusuf Ali", "Travel", 489, 216, "Cold nights, warm tea and a camel with firm opinions."],
];

export const books: Book[] = rows.map(([title, author, category, price, pages, description]) => ({
  id: title.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-"),
  title,
  author,
  category,
  price,
  pages,
  description,
}));
