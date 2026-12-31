/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // AVIF first where the browser takes it, WebP otherwise.
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
