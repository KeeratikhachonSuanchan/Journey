import { CircleCheck, Dumbbell, Languages, LayoutDashboard, Target, Wallet, type LucideIcon } from "lucide-react";

export type SectionKey = "dashboard" | "today" | "english" | "goals" | "finance" | "workout";

/** The app's sections, in the order both menus show them. Each has a line colour in globals.css. */
export const SECTIONS: { key: SectionKey; href: string; icon: LucideIcon }[] = [
  { key: "dashboard", href: "/dashboard", icon: LayoutDashboard },
  { key: "today", href: "/today", icon: CircleCheck },
  { key: "english", href: "/english", icon: Languages },
  { key: "goals", href: "/goals", icon: Target },
  { key: "finance", href: "/finance", icon: Wallet },
  { key: "workout", href: "/workout", icon: Dumbbell },
];

/** The section a path belongs to; a page outside all of them takes the dashboard's neutral colour. */
export function sectionOf(pathname: string): SectionKey {
  return SECTIONS.find(({ href }) => pathname === href || pathname.startsWith(`${href}/`))?.key ?? "dashboard";
}
