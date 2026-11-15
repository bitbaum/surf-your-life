"use client";
import { useTranslations } from "next-intl";
import { ProseField } from "@/components/ui/prose-field";
import type { FormState } from "../profile-form.helpers";

export function StepStory({
  form,
  onChange,
}: {
  form: FormState;
  onChange: <K extends keyof FormState>(key: K, val: FormState[K]) => void;
}) {
  const t = useTranslations("portal.profile");

  return (
    <div className="flex flex-col gap-4">
      <ProseField
        label={t("situationLabel")}
        value={form.currentSituation}
        onValueChange={(v) => onChange("currentSituation", v)}
        rows={5}
        placeholder={t("situationPlaceholder")}
      />
      <ProseField
        label={t("goalsLabel")}
        value={form.goals}
        onValueChange={(v) => onChange("goals", v)}
        rows={5}
        placeholder={t("goalsPlaceholder")}
      />
    </div>
  );
}
