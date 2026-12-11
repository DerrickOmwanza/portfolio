import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { Background } from "@/components/background";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { SmoothScroll } from "@/components/smooth-scroll";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "Derrick Omwanza — Full-Stack Developer",
  description:
    "Full-stack developer building production systems with a security-first mindset. React, Next.js, Node.js, PostgreSQL. Based in Kenya.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <link rel="preload" href="/models/derrick.glb" as="fetch" />
        <Background />
        <SiteNav />
        <SmoothScroll>
          <main className="flex flex-1 flex-col">{children}</main>
          <SiteFooter />
        </SmoothScroll>
      </body>
    </html>
  );
}
