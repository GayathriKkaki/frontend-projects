import { chats, HISTORY_PAGE, HISTORY_SIZE, historyPage, messagesToSave, parseMessages, type Message } from "../lib/chats";
import { DemoTransport, type Transport, type TransportEvent } from "../lib/transport";
import { makeStore } from "../store";
import { connect, loadFirstPages, loadOlder } from "../store/connection";
import { chatOpened, messageReceived, messageSent, selectChatList, selectMessages, selectWaiting, statusChanged } from "../store/messagesSlice";

const mine = (id: string, at = 1): Message => ({ id, chat: "asha", from: "me", text: id, at, status: "waiting" });

class FakeTransport implements Transport {
  sent: string[] = [];
  emit: (event: TransportEvent) => void = () => {};
  connect(onEvent: (event: TransportEvent) => void) {
    this.emit = onEvent;
  }
  disconnect() {}
  send({ id }: Message) {
    this.sent.push(id);
  }
}

describe("messages", () => {
  it("sends what was written offline, in order", () => {
    const store = makeStore();
    store.dispatch(messageSent(mine("second", 2)));
    store.dispatch(messageSent(mine("first", 1)));
    const transport = new FakeTransport();
    connect(store, transport);
    expect(transport.sent).toEqual(["first", "second"]);

    transport.emit({ type: "status", id: "first", status: "sent" });
    expect(selectWaiting(store.getState()).map(({ id }) => id)).toEqual(["second"]);
  });

  it("never moves a status backwards", () => {
    const store = makeStore();
    store.dispatch(messageSent(mine("a")));
    store.dispatch(statusChanged({ id: "a", status: "read" }));
    store.dispatch(statusChanged({ id: "a", status: "delivered" }));
    expect(selectMessages(store.getState())[0].status).toBe("read");
  });

  it("counts unread messages once, and only in chats that aren't open", () => {
    const store = makeStore();
    const message: Message = { id: "x", chat: "trek", from: "Sam", text: "Hi", at: 5 };
    store.dispatch(messageReceived(message));
    store.dispatch(messageReceived(message));
    store.dispatch(messageReceived({ ...message, id: "y", chat: "asha" }));
    const unread = () => Object.fromEntries(selectChatList(store.getState()).map((chat) => [chat.id, chat.unread]));
    expect(unread()).toMatchObject({ trek: 1, asha: 0 });
    store.dispatch(chatOpened("trek"));
    expect(unread().trek).toBe(0);
  });

  it("loads history a page at a time until it runs out", () => {
    const store = makeStore();
    loadFirstPages(store);
    expect(selectMessages(store.getState())).toHaveLength(HISTORY_PAGE * chats.length);
    for (let i = 0; i < 20; i++) loadOlder(store, "asha");
    expect(selectMessages(store.getState()).filter(({ chat }) => chat === "asha")).toHaveLength(HISTORY_SIZE);
  });

  it("saves new messages only, and ignores damaged ones", () => {
    const history = historyPage(chats[0], 10, 1e12);
    expect(messagesToSave([...history, mine("new")]).map(({ id }) => id)).toEqual(["new"]);
    expect(parseMessages([mine("ok"), { id: 1 }, null, { ...mine("bad"), chat: "nobody" }])).toEqual([mine("ok")]);
    expect(parseMessages("nope")).toEqual([]);
  });
});

describe("the demo connection", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("keeps events back while offline and never replies twice", () => {
    const transport = new DemoTransport();
    const events: TransportEvent[] = [];
    const listen = (event: TransportEvent) => events.push(event);
    transport.connect(listen);
    transport.send(mine("a"));
    transport.disconnect();
    jest.runAllTimers();
    expect(events).toEqual([]);

    transport.connect(listen);
    transport.send(mine("a"));
    jest.runAllTimers();
    expect(events.flatMap((event) => (event.type === "status" ? event.status : []))).toEqual(["sent", "delivered", "read"]);
    expect(events.filter(({ type }) => type === "message")).toHaveLength(1);
  });
});
