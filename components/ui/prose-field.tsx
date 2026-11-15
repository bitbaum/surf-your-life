"use client";

/**
 * ProseField — the one place this app lets a person type words.
 *
 * Every field is chatkit's `DictationField` (fleet rule: "The experience
 * belongs to the package"), so behaviour — 16px text, submit keys, the
 * microphone, error wiring — comes from the package and the app sets only
 * words and layout.
 *
 * Microphone OFF (`voice={false}`): everything typed here is clinical health
 * data, and speech would leave the box as audio. The privacy policy
 * (`messages/*.json`, `privacy.ai`, enforced by
 * `__tests__/privacy-processors.test.ts`) discloses only text sent to the
 * vendors in `AI_PROCESSORS`; no speech-to-text vendor is disclosed and the
 * app has no transcription route. The browser's built-in recogniser would
 * send audio to an undisclosed vendor too. Turning voice on is a
 * privacy-policy change first, then `voice={{ transcribeUrl }}` here.
 */

import type { ReactNode } from "react";
import { DictationField, type DictationFieldProps } from "@bitbaum/chatkit/react";
import { cn } from "@/lib/utils";

export interface ProseFieldProps {
  value: string;
  onValueChange: (next: string) => void;
  label?: ReactNode;
  /** Required when there is no visible `label`. */
  ariaLabel?: string;
  hint?: ReactNode;
  error?: ReactNode;
  id?: string;
  name?: string;
  placeholder?: string;
  /** `false`: a one-line field (a title). Default: a growing text area. */
  multiline?: boolean;
  rows?: number;
  maxLength?: number;
  required?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  onSubmit?: () => void;
  onKeyDown?: DictationFieldProps["onKeyDown"];
  className?: string;
}

export function ProseField({
  className,
  ariaLabel,
  label,
  placeholder,
  ...props
}: ProseFieldProps) {
  return (
    <DictationField
      {...props}
      label={label}
      placeholder={placeholder}
      ariaLabel={ariaLabel ?? (label ? undefined : placeholder)}
      voice={false}
      className={cn("w-full", className)}
    />
  );
}
