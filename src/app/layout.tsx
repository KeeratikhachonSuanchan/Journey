import type { Metadata, Viewport } from "next";
import { Anuphan, Atkinson_Hyperlegible_Next } from "next/font/google";
import { BottomNav } from "@/components/bottom-nav";
import { Nav } from "@/components/nav";
import { LocaleProvider } from "@/lib/i18n/context";
import { getLocale } from "@/lib/i18n/server";
import { ThemeProvider } from "@/lib/theme/context";
import { getTheme } from "@/lib/theme/server";
import "./globals.css";

// Thai and Latin drawn as one family: the whole interface, and every number.
const anuphan = Anuphan({ variable: "--font-anuphan", subsets: ["thai", "latin"] });

// The English being studied: I, l and 1 are never mistaken for each other.
const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  // Next has no metrics for this font, so it could not size a stand-in and would warn on every request.
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "Journey",
  description: "Personal finance and self-development tracker",
};

export async function generateViewport(): Promise<Viewport> {
  return {
    // The browser's own bar takes the page's ground colour (--background in globals.css).
    themeColor: (await getTheme()) === "dark" ? "#141518" : "#ffffff",
    // Lets the bottom bar reach the edge and pad itself around the home indicator.
    viewportFit: "cover",
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const theme = await getTheme();

  return (
    <html
      lang={locale}
      className={`${anuphan.variable} ${atkinson.variable} h-full antialiased ${theme === "dark" ? "dark" : ""}`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider initialTheme={theme}>
          <LocaleProvider locale={locale}>
            <Nav />
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-3 pb-[calc(5.75rem+env(safe-area-inset-bottom))] md:px-6 md:pt-8 md:pb-16">
              {children}
            </main>
            <BottomNav />
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
