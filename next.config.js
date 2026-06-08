/** @type {import('next').NextConfig} */
const nextConfig = {
  // This tells Next.js which image domains are allowed.
  // Google profile pictures come from this domain.
  images: {
    domains: ["lh3.googleusercontent.com"],
  },
};

module.exports = nextConfig;
