/**
 * Wrapper around HeroUI addToast that plays sound effects by toast type:
 * - color "success" -> alert-success.m4a
 * - color "danger" (error) -> sound-effect-error.m4a
 */
import { addToast as herouiAddToast } from "@heroui/react";
import { playAlertSuccess, playSoundEffectError } from "@/lib/audio";

type ToastOptions = Parameters<typeof herouiAddToast>[0];

export function addToast(options: ToastOptions): string | null {
  const color = options?.color ?? options?.severity;
  if (color === "success") {
    playAlertSuccess();
  } else if (color === "danger") {
    playSoundEffectError();
  }
  return herouiAddToast(options);
}
