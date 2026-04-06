import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://promptmaster.ai"),
  title: {
    default: "PromptMaster AI — Engineer Perfect Prompts",
    template: "%s | PromptMaster AI",
  },
  description:
    "Transform raw ideas into meticulously crafted AI prompts. Powered by OpenAI o1-preview. Built for creators, engineers, and studios.",
  authors: [{ name: "PromptMaster AI" }],
  creator: "PromptMaster AI",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export const viewport: Viewport = {
  themeColor: "#030305",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        {/* Preconnect to Google Fonts for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
