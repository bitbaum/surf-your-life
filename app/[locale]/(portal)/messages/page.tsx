import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ClinicMessenger } from "@/components/messaging/clinic-messenger";

export default async function PortalMessagesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const session = await auth();
  if (!session?.user?.id) redirect(`/${locale}/login`);

  return (
    <ClinicMessenger
      viewerId={session.user.id}
      locale={locale}
      basePath={`/${locale}/messages`}
      conversationId={null}
      newHref="/messages/new"
    />
  );
}
