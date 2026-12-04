/** The new Tallyable app (replaces the Streamlit UI). */
const nextConfig = {
  // Receipt photos and PDFs go through a server action on their way to the API (15 MB limit there).
  experimental: { serverActions: { bodySizeLimit: "16mb" } },
};
export default nextConfig;
