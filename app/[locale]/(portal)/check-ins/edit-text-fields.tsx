"use client";

import { useTranslations } from "next-intl";
import { ProseField } from "@/components/ui/prose-field";
import { FIELD_MAX_JOURNAL } from "@/lib/constants";

interface Props {
  hasJournal: boolean;
  journalEntry: string;
  setJournalEntry: (v: string) => void;
  wins: string;
  setWins: (v: string) => void;
  challenges: string;
  setChallenges: (v: string) => void;
  notes: string;
  setNotes: (v: string) => void;
}

export function EditTextFields({
  hasJournal,
  journalEntry,
  setJournalEntry,
  wins,
  setWins,
  challenges,
  setChallenges,
  notes,
  setNotes,
}: Props) {
  const t = useTranslations("portal.checkIns");

  if (hasJournal) {
    return (
      <div>
        <ProseField
          label={
            <>
              {t("editJournalLabel")}{" "}
              <span className="text-slate-400 font-normal normal-case">{t("editOptional")}</span>
            </>
          }
          value={journalEntry}
          onValueChange={(v) => setJournalEntry(v)}
          rows={4}
          maxLength={FIELD_MAX_JOURNAL}
        />
      </div>
    );
  }

  return (
    <>
      <div>
        <ProseField
          label={
            <>
              {t("editWinsLabel")}{" "}
              <span className="text-slate-400 font-normal normal-case">{t("editOptional")}</span>
            </>
          }
          value={wins}
          onValueChange={(v) => setWins(v)}
          rows={2}
        />
      </div>
      <div>
        <ProseField
          label={
            <>
              {t("editChallengesLabel")}{" "}
              <span className="text-slate-400 font-normal normal-case">{t("editOptional")}</span>
            </>
          }
          value={challenges}
          onValueChange={(v) => setChallenges(v)}
          rows={2}
        />
      </div>
      <div>
        <ProseField
          label={
            <>
              {t("editNotesLabel")}{" "}
              <span className="text-slate-400 font-normal normal-case">{t("editOptional")}</span>
            </>
          }
          value={notes}
          onValueChange={(v) => setNotes(v)}
          rows={3}
        />
      </div>
    </>
  );
}
