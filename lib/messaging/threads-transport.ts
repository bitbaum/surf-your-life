/**
 * The clinic's message threads as chatkit's `MessengerTransport`.
 *
 * The backend stays what it was (`/api/threads`, `/api/threads/[id]`,
 * `/api/threads/[id]/messages`, the same auth and e-mail notification); this
 * only maps its JSON to the shapes the Messenger draws. Features the backend
 * has no route for (uploads, reactions, edit, delete, live push) are left out,
 * and the Messenger hides them because the method is absent.
 */

import {
  MessengerError,
  type MessengerConversation,
  type MessengerMessage,
  type MessengerParticipant,
  type MessengerTransport,
} from "@bitbaum/chatkit/messenger";

type Person = { id: string; name: string | null; email?: string | null };
type MessageRow = {
  id: string;
  body: string;
  senderId: string;
  createdAt: string;
  sender?: Person | null;
};
type ThreadRow = {
  id: string;
  subject: string | null;
  clientId: string;
  createdAt: string;
  client?: Person | null;
  participants?: Person[];
  messages: MessageRow[];
};

/** Stands for the practice when no practitioner has written in a thread yet. */
export const TEAM_ACTOR = "team";

export type ThreadsTransportOptions = {
  viewerId: string;
  /** The practice's name, for a thread no practitioner has answered yet. */
  teamName: string;
  /** Shown when a sentence from the server is missing. */
  failed: string;
};

async function read<T>(res: Response, failed: string): Promise<T> {
  const json = (await res.json().catch(() => null)) as {
    success?: boolean;
    data?: T;
    error?: string;
  } | null;
  if (!res.ok || !json?.success || json.data === undefined) {
    throw new MessengerError(json?.error ?? failed);
  }
  return json.data;
}

function toMessage(threadId: string, row: MessageRow): MessengerMessage {
  return {
    id: row.id,
    threadId,
    authorId: row.senderId,
    body: row.body,
    createdAt: new Date(row.createdAt),
  };
}

function toConversation(row: ThreadRow, opts: ThreadsTransportOptions): MessengerConversation {
  const joinedAt = new Date(row.createdAt);
  const people = new Map<string, string>();
  const add = (p: Person | null | undefined) => {
    if (p && !people.has(p.id)) people.set(p.id, p.name ?? p.email ?? "");
  };
  add(row.client);
  row.participants?.forEach(add);
  row.messages.forEach((m) => add(m.sender));
  if (!people.has(opts.viewerId)) people.set(opts.viewerId, "");
  // A client's thread nobody at the practice has answered yet still has the
  // practice on the other side, so it never reads as "notes to self".
  if (people.size < 2) people.set(TEAM_ACTOR, opts.teamName);

  const participants: MessengerParticipant[] = [...people].map(([actorId, name]) => ({
    actorId,
    kind: "human",
    joinedAt,
    name: name || (actorId === row.clientId ? "" : opts.teamName),
  }));
  const last = row.messages.at(-1);
  return {
    id: row.id,
    subject: row.subject ?? undefined,
    createdAt: joinedAt,
    participants,
    last: last
      ? { body: last.body, authorId: last.senderId, createdAt: new Date(last.createdAt) }
      : null,
  };
}

export function threadsTransport(opts: ThreadsTransportOptions): MessengerTransport {
  return {
    async conversations({ signal }) {
      const rows = await read<ThreadRow[]>(await fetch("/api/threads", { signal }), opts.failed);
      return rows.map((r) => toConversation(r, opts));
    },

    async conversation(id, { signal }) {
      const row = await read<ThreadRow>(await fetch(`/api/threads/${id}`, { signal }), opts.failed);
      return toConversation(row, opts);
    },

    // The thread route returns every message and marks the thread read.
    async messages(id, { signal }) {
      const row = await read<ThreadRow>(await fetch(`/api/threads/${id}`, { signal }), opts.failed);
      return { messages: row.messages.map((m) => toMessage(id, m)), before: null };
    },

    async send(id, draft) {
      const res = await fetch(`/api/threads/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: draft.body }),
      });
      const { id: messageId } = await read<{ id: string }>(res, opts.failed);
      return {
        id: messageId,
        threadId: id,
        authorId: opts.viewerId,
        body: draft.body,
        createdAt: new Date(),
        clientId: draft.clientId,
        // Kept for this visit only: the backend has no reply link yet, so
        // after a reload the answer stands without its quote.
        replyTo: draft.replyTo ?? null,
      };
    },
  };
}
