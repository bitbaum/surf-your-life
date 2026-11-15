"use client";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { ProseField } from "@/components/ui/prose-field";
import type { FormState } from "../profile-form.helpers";

export function StepHealth({
  form,
  onChange,
}: {
  form: FormState;
  onChange: <K extends keyof FormState>(key: K, val: FormState[K]) => void;
}) {
  const t = useTranslations("portal.profile");

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-3">
        <input
          id="prev-therapy"
          type="checkbox"
          checked={form.previousTherapy}
          onChange={(e) => onChange("previousTherapy", e.target.checked)}
          className="mt-0.5 w-4 h-4 accent-teal-600"
        />
        <label htmlFor="prev-therapy" className="text-sm text-slate-700 leading-snug">
          {t("prevTherapyLabel")}
        </label>
      </div>
      <ProseField
        label={t("diagnosesLabel")}
        value={form.existingDiagnoses}
        onValueChange={(v) => onChange("existingDiagnoses", v)}
        rows={2}
        placeholder={t("diagnosesPlaceholder")}
      />
      <ProseField
        label={t("familyHistoryLabel")}
        value={form.familyHistory}
        onValueChange={(v) => onChange("familyHistory", v)}
        rows={2}
        placeholder={t("familyHistoryPlaceholder")}
      />
      <Input
        label={`${t("medicationsLabel")} ${t("medicationsOptional")}`}
        value={form.medications}
        onChange={(e) => onChange("medications", e.target.value)}
        placeholder={t("medicationsPlaceholder")}
      />
    </div>
  );
}
