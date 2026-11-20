import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { threads } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ClinicMessenger } from "@/components/messaging/clinic-messenger";

export default async function PortalThreadPage({
  params,
}: {
  params: Promise<{ locale: string; threadId: string }>;
}) {
  const { locale, threadId } = await params;
  setRequestLocale(locale);

  const session = await auth();
  if (!session?.user?.id) redirect(`/${locale}/login`);

  // A link to someone else's thread is a 404, as before; the API checks again.
  const thread = await db.query.threads.findFirst({
    where: eq(threads.id, threadId),
    columns: { clientId: true },
  });
  if (!thread || thread.clientId !== session.user.id) notFound();

  return (
    <ClinicMessenger
      viewerId={session.user.id}
      locale={locale}
      basePath={`/${locale}/messages`}
      conversationId={threadId}
      newHref="/messages/new"
    />
  );
}
