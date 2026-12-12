/** Static export: the site is plain HTML/CSS/JS, hosted free on GitHub Pages at tallyable.app (.github/workflows/pages.yml). */
const nextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};
export default nextConfig;
