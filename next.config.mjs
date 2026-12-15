/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    // Portfolio photography and studio assets are served from the existing
    // Supabase Storage bucket. Phase 2 changes the data source, not the media.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pvjwquzgfkspweijebwb.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
    // Next 16 defaults to [75]; hero photography gets one higher tier.
    qualities: [75, 82],
    // Portfolio photography rarely changes — cache optimized variants for 31 days.
    minimumCacheTTL: 2678400,
  },
};

export default nextConfig;
