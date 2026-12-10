/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    // Figma Sites slugs -> real routes
    return [
      { source: "/careers-2", destination: "/news", permanent: true },
      { source: "/careers-3", destination: "/subsidiaries", permanent: true },
    ];
  },
};
export default nextConfig;
