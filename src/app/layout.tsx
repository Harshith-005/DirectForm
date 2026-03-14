import type { Metadata } from "next";
import { Outfit, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const jbMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://directform.vercel.app"),
  title: {
    default: "DirectForm — Backendless Forms for Static Websites",
    template: "%s | DirectForm",
  },
  description: "Add a working contact form to any static website in under 5 minutes. No backend code, no servers, no hassle. Free to use serverless form endpoints.",
  keywords: ["form backend", "static site forms", "serverless forms", "contact form API", "html forms", "Next.js forms", "email notifications"],
  authors: [{ name: "DirectForm Team" }],
  creator: "DirectForm",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://directform.vercel.app",
    title: "DirectForm — Backendless Forms for Static Websites",
    description: "Add a working contact form to any static website in under 5 minutes without writing backend code.",
    siteName: "DirectForm",
    images: [
      {
        url: "/og-image.png", // Replace with a real 1200x630 image later
        width: 1200,
        height: 630,
        alt: "DirectForm Preview Graph",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DirectForm — Backendless Forms for Static Websites",
    description: "Add a working contact form to any static website in under 5 minutes.",
    images: ["/og-image.png"],
    creator: "@directform",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${outfit.variable} ${jbMono.variable} font-sans antialiased bg-background text-foreground selection:bg-purple-500/30 selection:text-white`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}