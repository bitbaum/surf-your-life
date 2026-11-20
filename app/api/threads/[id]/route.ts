import { isStaff } from "@/lib/domain/auth";
import { db } from "@/lib/db";
import { threads } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { markThreadAsReadFor } from "@/lib/db/thread-unread";
import { forbidden, notFound, okData, requireAuth } from "@/lib/api";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const authResult = await requireAuth();
  if (!authResult.ok) return authResult.response;
  const { session } = authResult;

  const { id } = await params;
  const isAdmin = isStaff(session.user.role);

  const thread = await db.query.threads.findFirst({
    where: eq(threads.id, id),
    with: {
      // Only what a reader sees: never the whole user row (it holds the password hash).
      client: { columns: { id: true, name: true, email: true } },
      messages: {
        columns: { id: true, body: true, senderId: true, createdAt: true },
        with: { sender: { columns: { id: true, name: true } } },
        orderBy: (msgs, { asc }) => [asc(msgs.createdAt)],
      },
    },
  });

  if (!thread) return notFound();

  // Authorization: clients can only see their own threads
  if (!isAdmin && thread.clientId !== session.user.id) {
    return forbidden();
  }

  await markThreadAsReadFor(id, session.user.id);

  return okData(thread);
}
