/** A note as the server keeps it. The version goes up with each change it accepts. */
export type RemoteNote = { id: string; title: string; body: string; updatedAt: number; version: number; deleted: boolean };

/** A note in this browser. `version` is the server version these changes were made on top of; 0 is a new note. */
export type Note = RemoteNote & {
  /** Has changes the server hasn't seen. */
  dirty: boolean;
  /** The server's version, when both sides changed. */
  theirs?: RemoteNote;
};

export type PushResult = { ok: true; version: number } | { ok: false; current: RemoteNote };

export interface LocalStore {
  all(): Promise<Note[]>;
  /**
   * Reads and writes one note in a single step, so an edit can't slip in between and be lost.
   * Return undefined to leave it as it is.
   */
  update(id: string, change: (current: Note | undefined) => Note | undefined): Promise<void>;
  remove(id: string): Promise<void>;
}

/** What syncing needs from a server. */
export interface Remote {
  /** Accepts a change only if it was based on the newest version. */
  push(note: Note): Promise<PushResult>;
  pull(): Promise<RemoteNote[]>;
}

export const emptyNote = (id: string, now: number): Note => ({ id, title: "", body: "", updatedAt: now, version: 0, deleted: false, dirty: true });

const fromRemote = (remote: RemoteNote): Note => ({ ...remote, dirty: false });
const sameText = (a: RemoteNote, b: RemoteNote) => a.title === b.title && a.body === b.body && a.deleted === b.deleted;

/**
 * Sends local changes, then fetches everyone else's. Nothing is overwritten: when both sides
 * changed a note, it keeps both versions and waits for the person to choose.
 */
export async function syncNotes(local: LocalStore, remote: Remote) {
  for (const note of await local.all()) {
    if (!note.dirty || note.theirs) continue;
    const result = await remote.push(note);
    await local.update(note.id, (now = note) => {
      // The note may have been edited while it was being sent.
      if (result.ok) return { ...now, version: result.version, dirty: now.updatedAt !== note.updatedAt };
      return sameText(now, result.current) ? fromRemote(result.current) : { ...now, theirs: result.current };
    });
  }

  for (const theirs of await remote.pull()) {
    await local.update(theirs.id, (mine) => {
      const wanted = mine ? !mine.dirty && theirs.version > mine.version : !theirs.deleted;
      return wanted ? fromRemote(theirs) : undefined;
    });
  }
  // Both sides agree these are deleted, so there is nothing left to remember.
  for (const note of await local.all()) if (note.deleted && !note.dirty) await local.remove(note.id);
}

/**
 * Prepares an edit for saving. `basedOn` is the time of the text the person was editing. If only
 * the version has moved on, that was this device's own sync. Any other change is left for the
 * next sync to find, as a conflict.
 */
export function rebase(edited: Note, basedOn: number | undefined, stored: Note | undefined): Note {
  const ownSync = stored && !stored.theirs && stored.updatedAt === basedOn && stored.version > edited.version;
  return ownSync ? { ...edited, version: stored.version } : edited;
}

export type Choice = "mine" | "theirs" | "both";

/** Settles a conflict. Returns the notes to save; `newId` is used when keeping both. */
export function resolveConflict(note: Note, choice: Choice, newId: string, now: number): Note[] {
  const { theirs, ...mine } = note;
  if (!theirs) return [note];
  if (choice === "theirs") return [fromRemote(theirs)];
  // Basing my text on their version tells the server I have seen it.
  if (choice === "mine") return [{ ...mine, version: theirs.version, updatedAt: now, dirty: true }];
  return [fromRemote(theirs), { ...mine, id: newId, title: `${mine.title || "Untitled"} (my copy)`, version: 0, updatedAt: now, dirty: true }];
}
