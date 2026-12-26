"use client";

import { useDeferredValue, useState } from "react";
import { CATEGORIES, searchVideos, type Category } from "../lib/videos";
import VideoCard from "./VideoCard";

export default function VideoBrowser() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | null>(null);
  const found = searchVideos(useDeferredValue(search), category);

  return (
    <section aria-labelledby="videos-heading">
      <h2 id="videos-heading">Videos</h2>
      <div className="filters">
        <label className="field field-search">
          Search videos
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <div className="chips" role="group" aria-label="Category">
          {[null, ...CATEGORIES].map((name) => (
            <button key={name ?? "All"} type="button" className="chip" aria-pressed={category === name} onClick={() => setCategory(name)}>
              {name ?? "All"}
            </button>
          ))}
        </div>
      </div>
      <p className="visually-hidden" role="status">
        {found.length} videos
      </p>
      {found.length === 0 ? (
        <p className="card">No videos match. Try another word or category.</p>
      ) : (
        <ul className="video-grid">
          {found.map((video) => (
            <li key={video.id}>
              <VideoCard video={video} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
