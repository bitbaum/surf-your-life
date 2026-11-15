"use client";

/**
 * ClinicMessenger — client ↔ practice messaging, drawn by chatkit's
 * `Messenger` over the clinic's own thread API (`lib/messaging/threads-transport`).
 *
 * The open conversation lives in the URL (`{basePath}/{id}`), so links from
 * e-mails, Back and reload work. Starting a thread keeps the app's own form
 * (a thread here has a subject), reached from the list's header.
 *
 * Microphone off: messages carry health data and no speech-to-text vendor is
 * disclosed in the privacy policy (see components/ui/prose-field.tsx).
 */

import "@bitbaum/chatkit/styles/messenger.css";
import { useMemo, useState } from "react";
import { useMessages, useTranslations } from "next-intl";
import { Messenger, type MessengerLabelOverrides } from "@bitbaum/chatkit/messenger";
import { Link, useRouter } from "@/i18n/navigation";
import { threadsTransport } from "@/lib/messaging/threads-transport";

interface Props {
  viewerId: string;
  locale: string;
  /** Localised path of the messages page, e.g. `/de/messages`. */
  basePath: string;
  conversationId: string | null;
  /** Where "New message" leads (app-relative, e.g. `/messages/new`). */
  newHref: string;
  /** Where Back from a conversation leads when it is not the messenger's own list (app-relative). */
  backHref?: string;
  /** Staff only: localised path a client's name in the top bar leads to, e.g. `/de/admin/clients`. */
  profileBase?: string;
}

export function ClinicMessenger({
  viewerId,
  locale,
  basePath,
  conversationId,
  newHref,
  backHref,
  profileBase,
}: Props) {
  const t = useTranslations("messages");
  const all = useMessages() as { messenger?: MessengerLabelOverrides };
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(conversationId);

  const transport = useMemo(
    () => threadsTransport({ viewerId, teamName: t("teamName"), failed: t("failedToSend") }),
    [viewerId, t],
  );

  function change(id: string | null) {
    if (id === null && backHref) return router.push(backHref);
    setOpenId(id);
    // Same page, new address: no reload, and Back steps through conversations.
    window.history.pushState(null, "", id ? `${basePath}/${id}` : basePath);
  }

  return (
    <div className="h-[calc(100dvh-12rem)] min-h-[420px]">
      <Messenger
        viewer={{ id: viewerId }}
        transport={transport}
        conversationId={openId}
        onConversationChange={change}
        composer={{ voice: false, attach: false }}
        listHeader={
          <div className="px-3 pb-2">
            <Link href={newHref} className="text-sm font-medium text-brand hover:underline">
              {t("newMessage")}
            </Link>
          </div>
        }
        profileHref={profileBase ? (p) => `${profileBase}/${p.actorId}` : undefined}
        locale={locale}
        labels={all.messenger}
        fill="parent"
      />
    </div>
  );
}
