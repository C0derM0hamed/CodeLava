import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
const isProd = process.env.NODE_ENV === "production";

/**
 * CSP: scripts are first-party only (Next inlines bootstrap scripts, hence 'unsafe-inline' until
 * we move to nonce-based CSP); media/img allow blob/data for WebGL textures and upload previews.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self' data:",
  "connect-src 'self'" + (isProd ? "" : " ws: wss:"),
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(isProd ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }] : []),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  poweredByHeader: false,
  output: "standalone", // minimal server bundle: smaller RAM/disk footprint on the VPS
  serverExternalPackages: ["@node-rs/argon2", "sharp"],
  // Keep the standalone bundle lean: never trace dev/test/source folders into the server output.
  outputFileTracingExcludes: {
    "*": ["./src/**", "./tests/**", "./test-results/**", "./docs/**", "./scripts/**", "./storage/**", "./drizzle/**", "./public/**", "./*.md", "./tsconfig.tsbuildinfo"],
  },
  images: {
    formats: ["image/avif", "image/webp"], // AVIF ~30% smaller; encodes are cached on a persistent volume and pre-warmed after deploy
    deviceSizes: [640, 828, 1080, 1280, 1920], // fewer variants = fewer sharp encodes + less cache disk
    imageSizes: [64, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    localPatterns: [{ pathname: "/media/**" }, { pathname: "/brand/**" }, { pathname: "/images/**" }],
  },
  experimental: {
    serverActions: { bodySizeLimit: "80mb" }, // quote form attachments (5 × 15MB) — validated per file server-side
    inlineCss: true, // CSS ships inside the HTML: no render-blocking stylesheet round-trips on slow mobile networks
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  async rewrites() {
    // Public uploads: /media/<uuid>.<ext> → storage route. Runs after public/ files, so /media/hero/* stays static.
    return { beforeFiles: [], afterFiles: [{ source: "/media/:key", destination: "/api/media/:key" }], fallback: [] };
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/media/hero/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/brand/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    ];
  },
};

export default withNextIntl(nextConfig);
