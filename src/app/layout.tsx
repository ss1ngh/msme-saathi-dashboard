import type { Metadata } from "next";
import { Fira_Sans } from "next/font/google";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Providers } from "@/components/providers";
import { getConnectionState } from "@/lib/db/config";
import "./globals.css";

const bodyFont = Fira_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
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
    <html lang="en" className={bodyFont.variable}>
      <body>
        <Providers>
          <DashboardShell connectionState={connectionState}>{children}</DashboardShell>
        </Providers>
      </body>
    </html>
  );
}
