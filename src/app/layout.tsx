import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { Background } from "@/components/background";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { nav, site } from "@/config";
import { SITE_URL } from "@/lib/site-url";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  adjustFontFallback: true,
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  adjustFontFallback: true,
});

const title = "Derrick Omwanza Atandi — Software Developer in Kenya";
const description =
  "From M-Pesa payments to secure authentication and monitoring, I build production systems that real businesses depend on. Software developer in Kenya.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  applicationName: site.fullName,
  authors: [{ name: site.fullName, url: SITE_URL }],
  creator: site.fullName,
  publisher: site.fullName,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_KE",
    url: "/",
    siteName: site.fullName,
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  colorScheme: "dark",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.fullName,
  alternateName: "Derrick Omwanza",
  url: SITE_URL,
  jobTitle: "Software Developer",
  email: site.email,
  telephone: site.phone,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Nairobi",
    addressCountry: "KE",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Jaramogi Oginga Odinga University of Science and Technology",
  },
  sameAs: nav.socials.map((social) => social.href),
  knowsAbout: [
    "React",
    "Next.js",
    "TypeScript",
    "Node.js",
    "Express",
    "PostgreSQL",
    "M-Pesa Daraja",
    "Application security",
  ],
  image: SITE_URL + "/opengraph-image?ce6f4c9bb4fa878c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        {/* Skip link for screen‑reader users */}
        <a
          href="#main"
          className="skip-link"
          aria-label="Skip to main content"
        >
          Skip to main content
        </a>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: site.fullName,
                url: SITE_URL,
                description: site.role,
                publisher: personJsonLd,
                image: SITE_URL + "/opengraph-image?ce6f4c9bb4fa878c",
              }
            ).replace(/</g, "\\u003c"),
          }}
        />
        <link rel="preconnect" href="https://github.com" />
        <link rel="preload" href="/models/derrick.glb" as="model" />
        <Background />
        <SiteNav />
        <main id="main" className="flex flex-1 flex-col">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
