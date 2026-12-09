/*
 * Public demo build: a static export for GitHub Pages, served under /Medelis.
 * Set NEXT_PUBLIC_BASE_PATH="" to serve from the root (e.g. `npm run dev`).
 */
const isProd = process.env.NODE_ENV === "production";
const explicitBasePath = process.env.NEXT_PUBLIC_BASE_PATH;
const basePath = explicitBasePath !== undefined ? explicitBasePath : isProd ? "/Medelis" : "";

const nextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
