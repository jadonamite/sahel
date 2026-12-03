export default function sitemap() {
  const base = "https://sahel.namite.xyz";
  return ["", "/check", "/oracle", "/terms", "/privacy", "/cookies"].map((p) => ({ url: `${base}${p}` }));
}
