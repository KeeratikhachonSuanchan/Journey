import type { Reflection } from "@/db/schema";
import type { Dictionary } from "@/lib/i18n";

/** What got in the way, in one line: "เวลาไม่พอ: ทำงานดึก". Empty when nothing was given. */
export function whyText(
  { reason, reasonTag }: { reason?: string | null; reasonTag?: Reflection["reasonTag"] },
  t: Dictionary
): string {
  return [reasonTag && t.enums.reasonTag[reasonTag], reason].filter(Boolean).join(": ");
}
