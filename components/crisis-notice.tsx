import { useTranslations } from "next-intl";

/** Swiss emergency (144) and helpline (143) numbers, shown on every page. */
export function CrisisNotice({ className = "" }: { className?: string }) {
  const t = useTranslations("crisis");

  return (
    <p role="note" className={`text-sm text-ink-muted ${className}`}>
      {t.rich("notice", {
        emergency: (chunks) => (
          <a href="tel:144" className="font-semibold underline">
            {chunks}
          </a>
        ),
        helpline: (chunks) => (
          <a href="tel:143" className="font-semibold underline">
            {chunks}
          </a>
        ),
      })}
    </p>
  );
}
