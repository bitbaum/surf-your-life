import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { threads } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ClinicMessenger } from "@/components/messaging/clinic-messenger";

export default async function AdminThreadPage({
  params,
}: {
  params: Promise<{ locale: string; threadId: string }>;
}) {
  const { locale, threadId } = await params;
  setRequestLocale(locale);

  const session = await auth();
  if (!session?.user?.id) return null;

  const thread = await db.query.threads.findFirst({
    where: eq(threads.id, threadId),
    columns: { id: true },
  });
  if (!thread) notFound();

  // The filterable, paginated list stays at /admin/messages; Back leads there.
  return (
    <ClinicMessenger
      viewerId={session.user.id}
      locale={locale}
      basePath={`/${locale}/admin/messages`}
      conversationId={threadId}
      newHref="/admin/messages/new"
      backHref="/admin/messages"
      profileBase={`/${locale}/admin/clients`}
    />
  );
}
