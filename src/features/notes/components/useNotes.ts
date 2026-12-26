import { useCallback, useEffect, useRef, useState } from "react";
import { demoServer, localNotes } from "../lib/database";
import { emptyNote, rebase, resolveConflict, syncNotes, type Choice, type Note } from "../lib/notes";

export type SyncState = "idle" | "syncing" | "failed";

/** Notes from this browser's database, kept in step with the server whenever there is a connection. */
export function useNotes(online: boolean) {
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [syncState, setSyncState] = useState<SyncState>("idle");
  const running = useRef(false);
  const again = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Saves happen one at a time, so a slow one can't undo a later one. */
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const refresh = useCallback(async () => {
    try {
      // Wait for edits that are still being saved, or they would vanish from the screen.
      await queue.current;
      setNotes((await localNotes.all()).sort((a, b) => b.updatedAt - a.updatedAt));
    } catch {
      setBlocked(true);
    }
  }, []);

  const sync = useCallback(async () => {
    // Straight after loading, `online` can still be the server's guess, so ask the browser too.
    if (!online || !navigator.onLine) return;
    // Only one at a time. A request that arrives meanwhile runs afterwards.
    if (running.current) {
      again.current = true;
      return;
    }
    running.current = true;
    setSyncState("syncing");
    try {
      do {
        again.current = false;
        await queue.current;
        await syncNotes(localNotes, demoServer);
      } while (again.current);
      setSyncState("idle");
    } catch {
      setSyncState("failed");
    } finally {
      running.current = false;
      await refresh();
    }
  }, [online, refresh]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the notes are loaded from the browser's database
    void refresh().then(sync);
    return () => clearTimeout(timer.current);
  }, [refresh, sync]);

  const save = useCallback(
    (changed: Note[], basedOn?: number) => {
      // Show it now, store it next, and send it after a pause in typing.
      setNotes((all) => {
        const ids = new Set(changed.map(({ id }) => id));
        return [...changed, ...(all ?? []).filter(({ id }) => !ids.has(id))].sort((a, b) => b.updatedAt - a.updatedAt);
      });
      queue.current = queue.current
        .then(async () => {
          for (const note of changed) {
            await localNotes.update(note.id, (stored) => rebase(note, basedOn, stored));
          }
        })
        .catch(() => setBlocked(true));
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void sync(), 600);
    },
    [sync],
  );

  return {
    notes: notes?.filter(({ deleted }) => !deleted) ?? null,
    waiting: notes?.filter(({ dirty }) => dirty).length ?? 0,
    blocked,
    syncState,
    sync,
    add() {
      const note = emptyNote(crypto.randomUUID(), Date.now());
      save([note]);
      return note.id;
    },
    edit: (note: Note, text: Partial<Pick<Note, "title" | "body">>) => save([{ ...note, ...text, updatedAt: Date.now(), dirty: true }], note.updatedAt),
    remove: (note: Note) => save([{ ...note, deleted: true, updatedAt: Date.now(), dirty: true }], note.updatedAt),
    resolve: (note: Note, choice: Choice) => save(resolveConflict(note, choice, crypto.randomUUID(), Date.now())),
    async editElsewhere(note: Note) {
      await demoServer.editElsewhere(note.id);
    },
  };
}
