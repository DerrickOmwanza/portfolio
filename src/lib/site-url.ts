const PRODUCTION_FALLBACK = "https://portfolio-psi-orpin-20.vercel.app";

/**
 * Canonical origin for metadata, sitemap and structured data.
 * Set NEXT_PUBLIC_SITE_URL to override (for example, after attaching a custom domain).
 * On Vercel, VERCEL_PROJECT_PRODUCTION_URL resolves to the production domain.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : PRODUCTION_FALLBACK)
).replace(/\/+$/, "");
