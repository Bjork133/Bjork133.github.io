/** @type {import('next').NextConfig} */
const nextConfig = {
  // static HTML in out/, so the site can live on GitHub Pages
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
}

export default nextConfig
