export default function sitemap() {
  const base = "https://sahel.namite.xyz";
  return ["", "/oracle", "/terms", "/privacy"].map((p) => ({ url: `${base}${p}` }));
}
