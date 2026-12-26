import type { LocalStore, Note, PushResult, Remote, RemoteNote } from "./notes";

const NAME = "offline-notes";
type StoreName = "notes" | "server";

const settle = <T,>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

function openDatabase() {
  const request = indexedDB.open(NAME, 1);
  request.onupgradeneeded = () => {
    request.result.createObjectStore("notes", { keyPath: "id" });
    request.result.createObjectStore("server", { keyPath: "id" });
  };
  return settle(request);
}

let opened: Promise<IDBDatabase> | undefined;

async function table(name: StoreName, mode: IDBTransactionMode) {
  opened ??= openDatabase();
  try {
    return (await opened).transaction(name, mode).objectStore(name);
  } catch (error) {
    // Lets the next try open it again.
    opened = undefined;
    throw error;
  }
}

export const localNotes: LocalStore = {
  all: async () => settle((await table("notes", "readonly")).getAll() as IDBRequest<Note[]>),
  async update(id, change) {
    const store = await table("notes", "readwrite");
    const next = change(await settle(store.get(id) as IDBRequest<Note | undefined>));
    if (next) await settle(store.put(next));
  },
  remove: async (id) => void (await settle((await table("notes", "readwrite")).delete(id))),
};

/** Behaves like a real request: slow, and impossible without a connection. */
async function request() {
  await new Promise((resolve) => setTimeout(resolve, 400));
  if (!navigator.onLine) throw new Error("No connection");
}

/**
 * Stands in for a server, because this project has no database. It keeps its own copy in this
 * browser, and follows the same rules a real one would, so only this object would need replacing.
 */
export const demoServer: Remote & { editElsewhere(id: string): Promise<void> } = {
  async push({ id, title, body, updatedAt, version, deleted }): Promise<PushResult> {
    await request();
    // One transaction, so nothing can change between the check and the save.
    const store = await table("server", "readwrite");
    const current = await settle(store.get(id) as IDBRequest<RemoteNote | undefined>);
    if (current && current.version !== version) return { ok: false, current };
    const next = version + 1;
    await settle(store.put({ id, title, body, updatedAt, version: next, deleted } satisfies RemoteNote));
    return { ok: true, version: next };
  },
  async pull() {
    await request();
    return settle((await table("server", "readonly")).getAll() as IDBRequest<RemoteNote[]>);
  },
  /** Changes the server's copy, as a second phone or laptop would. */
  async editElsewhere(id) {
    const store = await table("server", "readwrite");
    const current = await settle(store.get(id) as IDBRequest<RemoteNote | undefined>);
    if (!current) return;
    const body = `${current.body}\nAdded on my other device.`.trim();
    await settle(store.put({ ...current, body, version: current.version + 1, updatedAt: Date.now() }));
  },
};
