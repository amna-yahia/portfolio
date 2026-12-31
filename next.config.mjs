/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // AVIF first where the browser takes it, WebP otherwise.
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        // The frames and prints rarely change, so a browser can keep them for a
        // day and look for a newer one in the background after that.
        source: "/art/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=2592000",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
