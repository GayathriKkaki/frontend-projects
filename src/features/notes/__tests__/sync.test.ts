import { emptyNote, rebase, resolveConflict, syncNotes, type LocalStore, type Note, type Remote, type RemoteNote } from "../lib/notes";

function makeLocal(notes: Note[] = []): LocalStore & { map: Map<string, Note> } {
  const map = new Map(notes.map((note) => [note.id, note]));
  return {
    map,
    all: async () => [...map.values()],
    async update(id, change) {
      const next = change(map.get(id));
      if (next) map.set(id, next);
    },
    remove: async (id) => void map.delete(id),
  };
}

function makeRemote(): Remote & { map: Map<string, RemoteNote>; pushes: number } {
  const map = new Map<string, RemoteNote>();
  return {
    map,
    pushes: 0,
    async push({ id, title, body, updatedAt, version, deleted }) {
      this.pushes++;
      const current = map.get(id);
      if (current && current.version !== version) return { ok: false, current };
      map.set(id, { id, title, body, updatedAt, version: version + 1, deleted });
      return { ok: true, version: version + 1 };
    },
    pull: async () => [...map.values()],
  };
}

const note = (body: string, extra: Partial<Note> = {}): Note => ({ ...emptyNote("a", 1), title: "List", body, ...extra });

describe("syncing notes", () => {
  it("sends each change once, and another device receives it", async () => {
    const [phone, laptop, remote] = [makeLocal([note("milk")]), makeLocal(), makeRemote()];
    await syncNotes(phone, remote);
    await syncNotes(phone, remote);
    await syncNotes(laptop, remote);
    expect(remote.pushes).toBe(1);
    expect(laptop.map.get("a")).toMatchObject({ body: "milk", version: 1, dirty: false });
  });

  it("keeps both versions when both sides changed", async () => {
    const [phone, remote] = [makeLocal([note("milk")]), makeRemote()];
    await syncNotes(phone, remote);
    remote.map.set("a", { ...remote.map.get("a")!, body: "eggs", version: 2 });
    phone.map.set("a", { ...phone.map.get("a")!, body: "tea", updatedAt: 2, dirty: true });
    await syncNotes(phone, remote);
    expect(phone.map.get("a")).toMatchObject({ body: "tea", theirs: { body: "eggs" } });
    expect(remote.map.get("a")!.body).toBe("eggs");

    for (const resolved of resolveConflict(phone.map.get("a")!, "mine", "b", 3)) phone.map.set(resolved.id, resolved);
    await syncNotes(phone, remote);
    expect(remote.map.get("a")).toMatchObject({ body: "tea", version: 3 });
    expect(phone.map.get("a")).toMatchObject({ body: "tea", dirty: false });
    expect(phone.map.get("a")!.theirs).toBeUndefined();
  });

  it("can keep theirs, or both", () => {
    const conflict = note("tea", { version: 1, theirs: { ...note("eggs"), version: 2 } });
    expect(resolveConflict(conflict, "theirs", "b", 3).map(({ body }) => body)).toEqual(["eggs"]);
    const [theirs, mine] = resolveConflict(conflict, "both", "b", 3);
    expect(theirs).toMatchObject({ id: "a", body: "eggs", dirty: false });
    expect(mine).toMatchObject({ id: "b", body: "tea", version: 0, dirty: true });
    expect(mine.theirs).toBeUndefined();
  });

  it("doesn't lose an edit made while syncing", async () => {
    const [phone, remote] = [makeLocal([note("milk")]), makeRemote()];
    const push = remote.push.bind(remote);
    remote.push = async (sent) => {
      phone.map.set("a", { ...sent, body: "milk, bread", updatedAt: 2 });
      return push(sent);
    };
    await syncNotes(phone, remote);
    expect(phone.map.get("a")).toMatchObject({ body: "milk, bread", dirty: true, version: 1 });
  });

  it("tells its own sync apart from a change made elsewhere", () => {
    const edited = note("milk, bread", { version: 1, updatedAt: 5 });
    expect(rebase(edited, 4, note("milk", { version: 2, updatedAt: 4 })).version).toBe(2);
    expect(rebase(edited, 4, note("eggs", { version: 2, updatedAt: 9 })).version).toBe(1);
    expect(rebase(edited, undefined, undefined)).toBe(edited);
  });

  it("deletes everywhere, but an edit elsewhere isn't deleted without asking", async () => {
    const [phone, laptop, remote] = [makeLocal([note("milk")]), makeLocal(), makeRemote()];
    await syncNotes(phone, remote);
    await syncNotes(laptop, remote);
    phone.map.set("a", { ...phone.map.get("a")!, deleted: true, dirty: true, updatedAt: 2 });
    await syncNotes(phone, remote);
    expect(phone.map.size).toBe(0);
    laptop.map.set("a", { ...laptop.map.get("a")!, body: "milk!", dirty: true, updatedAt: 3 });
    await syncNotes(laptop, remote);
    expect(laptop.map.get("a")).toMatchObject({ body: "milk!", theirs: { deleted: true } });
  });
});
