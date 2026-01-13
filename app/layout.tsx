import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "WATCHFOLIO | TV Ratings Dashboard",
  description: "Professional TV show ratings analysis. Episode data visualized as market charts. Data from SeriesGraph.com",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${ibmPlexMono.variable} ${ibmPlexSans.variable} font-mono antialiased bg-terminal-black text-terminal-text min-h-screen flex flex-col selection:bg-terminal-amber/30 selection:text-terminal-amber`}
      >
        {/* Scanline overlay */}
        <div className="scanlines pointer-events-none" />

        {/* CRT glow effect */}
        <div className="crt-glow pointer-events-none" />

        <main className="flex-1 relative z-10">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
