export const metadata = { title: "Privacy · Sahel", alternates: { canonical: "/privacy" } };
export default function Privacy() {
  return (
    <article className="legal">
      <h1>Privacy</h1>
      <p>Sahel has no accounts and sets no cookies. When you check a quote we store what you entered and the result, so the report link works. Anyone with the link can open that report.</p>
      <p>When you send a quote to be read, the photo, PDF or text goes to Groq, which reads the supplier and the lines and returns them. Sahel does not keep the file or the text; only the lines you confirm are saved with the check.</p>
      <p>To build the report we send the supplier name and the town's coordinates to providers on Telegraph, the town's coordinates to the EU PVGIS service, and ask Nigeria Customs for the day's exchange rate. We do not send anything about you. Fonts are served from this site. Namite Studio runs Sahel.</p>
    </article>
  );
}
