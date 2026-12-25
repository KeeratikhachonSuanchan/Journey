"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { setTheme } from "@/lib/theme/actions";
import { useTheme } from "@/lib/theme/context";
import { useT } from "@/lib/i18n/context";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const t = useT().nav;
  const { theme, setThemeLocal } = useTheme();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    setThemeLocal(next);
    startTransition(async () => {
      await setTheme(next);
      router.refresh();
    });
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      disabled={isPending}
      aria-label={theme === "dark" ? t.toLight : t.toDark}
      className="text-muted-foreground"
    >
      {theme === "dark" ? <Sun /> : <Moon />}
    </Button>
  );
}
