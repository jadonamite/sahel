import { Mark } from "../../ui/Mark";
export const metadata = { title: "Privacy · Sahel" };
export default function Privacy() {
  return (
    <main className="lg">
      <a className="sh-brand" href="/"><Mark />Sahel</a>
      <h1>Privacy</h1>
      <p>Sahel has no accounts and sets no cookies. When you check a quote we store what you entered and the result, so the report link works. Anyone with the link can open that report.</p>
      <p>To build the report we send the supplier name and the town's coordinates to providers on Telegraph, the town's coordinates to the EU PVGIS service, and ask Nigeria Customs for the day's exchange rate. We do not send anything about you. Fonts are served from this site. Namite Studio runs Sahel.</p>
    </main>
  );
}
