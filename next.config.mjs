/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Telegram Mini App iframe ichida ishlaydi — rasmlar statik public/ dan olinadi.
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
