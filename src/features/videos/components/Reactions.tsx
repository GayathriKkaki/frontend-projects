"use client";

import { useState, type FormEvent } from "react";
import { useStored } from "@/components/useStored";
import { parseComments, parseLikes } from "../lib/saved";

const MAX_COMMENT = 500;

/** Likes and comments. Both stay in this browser. */
export default function Reactions({ videoId }: { videoId: string }) {
  const [likes, setLikes] = useStored("video-likes", parseLikes);
  const [comments, setComments] = useStored("video-comments", parseComments);
  const [text, setText] = useState("");
  const liked = likes.includes(videoId);
  const shown = comments.filter(({ video }) => video === videoId);

  function add(event: FormEvent) {
    event.preventDefault();
    const comment = text.trim();
    if (!comment) return;
    setComments((all) => [{ id: crypto.randomUUID(), video: videoId, text: comment }, ...all]);
    setText("");
  }

  return (
    <>
      <div className="actions">
        <button
          type="button"
          className="chip"
          aria-pressed={liked}
          onClick={() => setLikes((all) => (liked ? all.filter((id) => id !== videoId) : [...all, videoId]))}
        >
          {liked ? "Liked" : "Like"}
        </button>
      </div>
      <section aria-labelledby="comments-heading">
        <h3 id="comments-heading">Your comments</h3>
        <form className="chat-form" onSubmit={add}>
          <input aria-label="Add a comment" placeholder="Add a comment" maxLength={MAX_COMMENT} value={text} onChange={(event) => setText(event.target.value)} />
          <button type="submit" className="button" disabled={!text.trim()}>
            Comment
          </button>
        </form>
        {shown.length === 0 ? (
          <p className="note">No comments yet. Only you can see what you write here.</p>
        ) : (
          <ul className="task-list">
            {shown.map(({ id, text }) => (
              <li key={id} className="card task">
                <p>{text}</p>
                <button type="button" className="link-button" onClick={() => setComments((all) => all.filter((item) => item.id !== id))}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
