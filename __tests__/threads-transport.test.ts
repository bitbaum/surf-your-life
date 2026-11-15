import { afterEach, describe, expect, it, vi } from "vitest";
import { conversationTitle, DEFAULT_MESSENGER_LABELS } from "@bitbaum/chatkit/messenger";
import { threadsTransport, TEAM_ACTOR } from "@/lib/messaging/threads-transport";

const opts = { viewerId: "client-1", teamName: "Team", failed: "Failed" };

function respond(data: unknown, ok = true) {
  return vi.fn(
    async () =>
      new Response(JSON.stringify({ success: ok, data, error: ok ? undefined : "Nope" }), {
        status: ok ? 200 : 400,
      }),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("threadsTransport", () => {
  it("maps a client's unanswered thread so the practice is on the other side", async () => {
    vi.stubGlobal(
      "fetch",
      respond([
        {
          id: "t1",
          subject: "Sleep",
          clientId: "client-1",
          createdAt: "2026-11-01T10:00:00Z",
          client: { id: "client-1", name: "Ana", email: "a@example.com" },
          participants: [{ id: "client-1", name: "Ana" }],
          messages: [
            { id: "m1", body: "Hi", senderId: "client-1", createdAt: "2026-11-01T10:00:00Z" },
          ],
        },
      ]),
    );
    const [c] = await threadsTransport(opts).conversations({});
    expect(c.participants.map((p) => p.actorId)).toEqual(["client-1", TEAM_ACTOR]);
    expect(c.last?.body).toBe("Hi");
    expect(conversationTitle(c, "client-1", DEFAULT_MESSENGER_LABELS.titles)).toBe("Sleep");
  });

  it("names a practitioner who wrote, and returns messages oldest first", async () => {
    vi.stubGlobal(
      "fetch",
      respond({
        id: "t1",
        subject: null,
        clientId: "client-1",
        createdAt: "2026-11-01T10:00:00Z",
        client: { id: "client-1", name: null, email: "a@example.com" },
        messages: [
          {
            id: "m1",
            body: "Hi",
            senderId: "client-1",
            createdAt: "2026-11-01T10:00:00Z",
            sender: { id: "client-1", name: null },
          },
          {
            id: "m2",
            body: "Hello",
            senderId: "dr-1",
            createdAt: "2026-11-01T11:00:00Z",
            sender: { id: "dr-1", name: "Dr Meier" },
          },
        ],
      }),
    );
    const t = threadsTransport({ ...opts, viewerId: "dr-1" });
    const c = await t.conversation!("t1", {});
    expect(conversationTitle(c, "dr-1", DEFAULT_MESSENGER_LABELS.titles)).toBe("a@example.com");
    const { messages, before } = await t.messages("t1", {});
    expect(messages.map((m) => m.authorId)).toEqual(["client-1", "dr-1"]);
    expect(before).toBeNull();
  });

  it("sends through the existing route and echoes the clientId", async () => {
    const fetch = respond({ id: "m9" });
    vi.stubGlobal("fetch", fetch);
    const m = await threadsTransport(opts).send("t1", {
      clientId: "c-1",
      body: "Thanks",
      attachments: [],
    });
    expect(fetch).toHaveBeenCalledWith(
      "/api/threads/t1/messages",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ body: "Thanks" }) }),
    );
    expect(m).toMatchObject({
      id: "m9",
      threadId: "t1",
      authorId: "client-1",
      body: "Thanks",
      clientId: "c-1",
    });
  });

  it("shows the server's sentence when a send is refused", async () => {
    vi.stubGlobal("fetch", respond(undefined, false));
    await expect(
      threadsTransport(opts).send("t1", { clientId: "c", body: "x", attachments: [] }),
    ).rejects.toMatchObject({ userMessage: "Nope" });
  });
});
