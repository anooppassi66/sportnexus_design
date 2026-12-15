/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.figma.com",
        pathname: "/api/mcp/asset/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "5001",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "52.64.40.205",
        port: "4003",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "32.199.52.84",
        port: "4004",
        pathname: "/uploads/**",
      },
       {
        protocol: "http",
        hostname: "32.199.52.84",
        port: "5001",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "sports.astrainternal.com",
        pathname: "/uploads/**",
      }
    ],
  },
};

module.exports = nextConfig;
