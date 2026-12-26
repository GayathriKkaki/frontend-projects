"use client";

import { useState } from "react";
import type { Choice, Note } from "../lib/notes";
import { useNotes } from "./useNotes";
import { useOfflineApp } from "./useOfflineApp";

const when = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function Notes() {
  const [paused, setPaused] = useState(false);
  const { online: hasNetwork, ready, install } = useOfflineApp();
  const online = hasNetwork && !paused;
  const { notes, waiting, blocked, syncState, sync, add, edit, remove, resolve, editElsewhere } = useNotes(online);
  const [openId, setOpenId] = useState<string | null>(null);
  const [changedElsewhere, setChangedElsewhere] = useState(false);
  const open = notes?.find(({ id }) => id === openId) ?? null;

  if (blocked) {
    return (
      <p className="card" role="alert">
        This browser isn&apos;t letting the page save notes. Private windows sometimes do this. Try a normal window.
      </p>
    );
  }
  if (!notes) return <p className="card">Loading notes…</p>;

  const waitingText = `${waiting} ${waiting === 1 ? "change" : "changes"} waiting`;
  const status = !online
    ? `Offline. ${waiting ? `${waitingText} to sync.` : "You can keep writing."}`
    : syncState === "syncing"
      ? "Syncing…"
      : syncState === "failed"
        ? "Syncing didn't work. Your notes are safe on this device."
        : waiting
          ? `${waitingText}.`
          : "Everything is synced.";

  return (
    <>
      <div className="actions">
        <label className="checkbox">
          <input type="checkbox" checked={paused} onChange={(event) => setPaused(event.target.checked)} />
          Work offline
        </label>
        <p className="note" role="status">
          {status} {ready && "This page also opens without a connection."}
        </p>
        <button type="button" className="button" onClick={() => void sync()} disabled={!online || syncState === "syncing"}>
          Sync now
        </button>
        {install && (
          <button type="button" className="button" onClick={install}>
            Install app
          </button>
        )}
      </div>

      <div className="notes">
        <section aria-labelledby="notes-heading">
          <div className="report-heading">
            <h2 id="notes-heading">Notes</h2>
            <button
              type="button"
              className="button button-primary"
              onClick={() => {
                setOpenId(add());
                setChangedElsewhere(false);
              }}
            >
              New note
            </button>
          </div>
          {notes.length === 0 ? (
            <p className="card">No notes yet. Write one, then try it offline.</p>
          ) : (
            <ul className="task-list">
              {notes.map((note) => (
                <li key={note.id}>
                  <button
                    type="button"
                    className="card note-item"
                    aria-current={note.id === openId ? "true" : undefined}
                    onClick={() => {
                      setOpenId(note.id);
                      setChangedElsewhere(false);
                    }}
                  >
                    <strong>{note.title || "Untitled"}</strong>
                    <span className="note">
                      {note.theirs ? "Needs your choice" : note.dirty ? "Waiting to sync" : "Synced"} · {when.format(note.updatedAt)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {open && (
          <section className="card" aria-label="Edit note">
            {open.theirs ? (
              <Conflict note={open} onChoose={(choice) => resolve(open, choice)} />
            ) : (
              <>
                <div className="task-form">
                  <label className="field">
                    Title
                    <input maxLength={120} value={open.title} onChange={(event) => edit(open, { title: event.target.value })} />
                  </label>
                  <label className="field">
                    Note
                    <textarea rows={9} maxLength={20000} value={open.body} onChange={(event) => edit(open, { body: event.target.value })} />
                  </label>
                </div>
                <div className="actions">
                  <button
                    type="button"
                    className="button"
                    disabled={open.version === 0}
                    onClick={async () => {
                      await editElsewhere(open);
                      setChangedElsewhere(true);
                    }}
                  >
                    Edit on another device
                  </button>
                  <button type="button" className="button" onClick={() => remove(open)}>
                    Delete note
                  </button>
                </div>
                <p className="note" role="status">
                  {open.version === 0
                    ? "Sync this note once, then you can pretend to edit it on another device."
                    : changedElsewhere
                      ? "Another device changed this note. Sync to get the change, or edit it here first to cause a conflict."
                      : ""}
                </p>
              </>
            )}
          </section>
        )}
      </div>
    </>
  );
}

function Conflict({ note, onChoose }: { note: Note; onChoose: (choice: Choice) => void }) {
  const versions = [
    { label: "This device", ...note },
    { label: "Other device", ...note.theirs! },
  ];
  return (
    <>
      <h2>This note changed in two places</h2>
      <p>Nothing has been lost. Choose what to keep.</p>
      <div className="conflict">
        {versions.map(({ label, title, body, deleted }) => (
          <div key={label}>
            <h3>{label}</h3>
            {deleted ? (
              <p className="note">Deleted</p>
            ) : (
              <>
                <p>
                  <strong>{title || "Untitled"}</strong>
                </p>
                <p className="task-notes">{body}</p>
              </>
            )}
          </div>
        ))}
      </div>
      <div className="actions">
        <button type="button" className="button" onClick={() => onChoose("mine")}>
          Keep this device&apos;s
        </button>
        <button type="button" className="button" onClick={() => onChoose("theirs")}>
          Keep the other
        </button>
        <button type="button" className="button" onClick={() => onChoose("both")}>
          Keep both
        </button>
      </div>
    </>
  );
}
