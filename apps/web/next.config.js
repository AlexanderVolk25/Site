/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost', 'crafatar.com', 'minotar.net'],
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
    NEXT_PUBLIC_SERVER_IP: process.env.NEXT_PUBLIC_SERVER_IP || 'play.example.com',
  },
};

module.exports = nextConfig;
