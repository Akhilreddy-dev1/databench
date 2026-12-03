import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { UserSessionProvider } from "@/components/layout/UserSessionProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DataBench — Open-Source Data Science & ML Practice Platform",
  description:
    "Interactive browser-native coding challenges across NumPy, Pandas, SQL, and Scikit-learn with structured side-by-side DataFrame and table diffs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <ThemeProvider>
          <UserSessionProvider>{children}</UserSessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
