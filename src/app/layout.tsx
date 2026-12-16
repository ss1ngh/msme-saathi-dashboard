import type { Metadata } from "next";
import { Newsreader, Public_Sans } from "next/font/google";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Providers } from "@/components/providers";
import { getConnectionState } from "@/lib/db/config";
import "./globals.css";

const bodyFont = Public_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const displayFont = Newsreader({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "MSME Saathi · Programme Dashboard",
    template: "%s · MSME Saathi",
  },
  description:
    "SIDBI programme monitoring dashboard for MSME Saathi: onboarding, engagement, outcomes and interaction history.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const connectionState = getConnectionState();

  return (
    <html lang="en" className={`${bodyFont.variable} ${displayFont.variable}`}>
      <body>
        <Providers>
          <DashboardShell connectionState={connectionState}>
            {children}
          </DashboardShell>
        </Providers>
      </body>
    </html>
  );
}
