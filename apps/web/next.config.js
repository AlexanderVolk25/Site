/** @type {import('next').NextConfig} */

// NEXT_OUTPUT=export  → static HTML/CSS/JS for upload to shared hosting (e.g. MyArena)
// NEXT_OUTPUT=standalone → Node.js standalone server (used in Docker)
// (unset)            → default Next.js development/server mode
const outputMode = process.env.NEXT_OUTPUT;

const nextConfig = {
  ...(outputMode ? { output: outputMode } : {}),
  // trailingSlash makes every page export as page/index.html — required for static hosting
  ...(outputMode === 'export' ? { trailingSlash: true } : {}),
  images: {
    // Static export cannot use Next.js Image Optimization; fall back to plain <img>
    unoptimized: outputMode === 'export',
    domains: [
      'localhost',
      'crafatar.com',
      'minotar.net',
      'goldmine.myarena.site',
    ],
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
    NEXT_PUBLIC_SERVER_IP: process.env.NEXT_PUBLIC_SERVER_IP || 'play.example.com',
  },
};

module.exports = nextConfig;
