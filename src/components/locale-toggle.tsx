"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setLocale } from "@/lib/i18n/actions";
import { useLocale, useT } from "@/lib/i18n/context";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n";

export function LocaleToggle() {
  const t = useT().nav;
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function toggle() {
    const next: Locale = locale === "en" ? "th" : "en";
    startTransition(async () => {
      await setLocale(next);
      router.refresh();
    });
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      disabled={isPending}
      aria-label={t.switchLanguage}
      className="text-muted-foreground"
    >
      {locale === "en" ? "TH" : "EN"}
    </Button>
  );
}
