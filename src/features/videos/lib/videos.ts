export const CATEGORIES = ["Nature", "Space", "Travel"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Video = {
  id: string;
  title: string;
  channel: string;
  category: Category;
  views: number;
  description: string;
  /** The folder in public/media. The sample videos share three clips. */
  clip: "tide" | "orbit" | "night-train";
};

export const CLIP_SECONDS = 24;

// Every video, channel and view count here is made up.
const rows: [title: string, channel: string, category: Category, views: number, clip: Video["clip"], description: string][] = [
  ["Sunset over the bay", "Slow Water", "Nature", 48200, "tide", "A small boat, a low sun and nowhere to be."],
  ["Four planets, four speeds", "Backyard Orbit", "Space", 129000, "orbit", "Why the closest planet always wins the race."],
  ["Last train through the city", "Window Seat", "Travel", 76400, "night-train", "Four red carriages and a skyline that won't sleep."],
  ["How waves carry energy", "Slow Water", "Nature", 21900, "tide", "Water mostly moves up and down. The wave is what travels."],
  ["Drawing an orbit by hand", "Backyard Orbit", "Space", 33800, "orbit", "Two pins, a loop of string and a pencil."],
  ["Night windows", "Window Seat", "Travel", 9400, "night-train", "Counting lit windows from a moving train."],
  ["Sailing on a quiet evening", "Slow Water", "Travel", 15700, "tide", "What to pack for three hours on calm water."],
  ["What the stars are doing", "Backyard Orbit", "Space", 88100, "orbit", "They twinkle because of our air, not because of the stars."],
  ["The sound of a sleeper train", "Window Seat", "Travel", 54600, "night-train", "A gentle ride for the end of the day."],
];

export const videos: Video[] = rows.map(([title, channel, category, views, clip, description]) => ({
  id: title.toLowerCase().replace(/['’,]/g, "").replace(/[^a-z0-9]+/g, "-"),
  title,
  channel,
  category,
  views,
  clip,
  description,
}));

export const findVideo = (id: string) => videos.find((video) => video.id === id);

export function searchVideos(search: string, category: Category | null) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return videos.filter((video) => {
    const text = `${video.title} ${video.channel} ${video.category}`.toLowerCase();
    return (!category || video.category === category) && words.every((word) => text.includes(word));
  });
}

/** Same channel first, then the same category, then the most watched. */
export function upNext(current: Video) {
  const closeness = (video: Video) => (video.channel === current.channel ? 2 : 0) + (video.category === current.category ? 1 : 0);
  return videos.filter(({ id }) => id !== current.id).sort((a, b) => closeness(b) - closeness(a) || b.views - a.views);
}

const compact = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
export const formatViews = (views: number) => `${compact.format(views)} views`;
