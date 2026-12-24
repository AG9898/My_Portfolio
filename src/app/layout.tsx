import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import { HANDOFF_SCRIPT } from "./components/Guide/guideHandoff";
import SiteShell from "./components/View/SiteShell";
import { ARRIVAL_SCRIPT, VIEW_SCRIPT } from "./components/View/viewScript";
import { PORTFOLIO_LOGO_SRC } from "./components/logoAssets";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "./siteMetadata";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  // Every address serves the same readable page, so they count as one.
  alternates: { canonical: "/" },
  icons: {
    icon: PORTFOLIO_LOGO_SRC,
    apple: PORTFOLIO_LOGO_SRC,
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", interactiveWidget: "resizes-content" };

export default function RootLayout(_props: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* First: it takes a one-time code out of the address. */}
        <script dangerouslySetInnerHTML={{ __html: HANDOFF_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: VIEW_SCRIPT }} />
      </head>
      <body
        style={{
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', sans-serif",
        }}
      >
        <ThemeProvider
          attribute="data-theme"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <SiteShell />
        </ThemeProvider>
        <script dangerouslySetInnerHTML={{ __html: ARRIVAL_SCRIPT }} />
      </body>
    </html>
  );
}
