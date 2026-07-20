import type { Metadata, Viewport } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import { Providers } from "@/components/layout/Providers";

export const metadata: Metadata = {
  title: {
    default: "Figma2Code AI — Pixel-Perfect Frontend Generation",
    template: "%s | Figma2Code AI",
  },
  description:
    "Convert any Figma design into production-ready, pixel-perfect frontend code with AI. Supports React, Next.js, Vue, Angular, Svelte, and more.",
  keywords: [
    "figma to code",
    "figma to react",
    "figma to nextjs",
    "design to code",
    "AI code generation",
    "frontend generator",
    "figma export",
  ],
  authors: [{ name: "Figma2Code AI" }],
  creator: "Figma2Code AI",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://figma2code.ai"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://figma2code.ai",
    title: "Figma2Code AI — Pixel-Perfect Frontend Generation",
    description: "Convert any Figma design into production-ready frontend code instantly.",
    siteName: "Figma2Code AI",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Figma2Code AI",
    description: "Convert any Figma design into production-ready frontend code instantly.",
    images: ["/og-image.png"],
    creator: "@figma2code",
  },
  robots: { index: true, follow: true },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <Providers>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "#1c1c22",
                color: "#f8fafc",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "10px",
                fontSize: "14px",
              },
              success: {
                iconTheme: { primary: "#22c55e", secondary: "#0a0a0e" },
              },
              error: {
                iconTheme: { primary: "#ef4444", secondary: "#0a0a0e" },
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
