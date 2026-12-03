import { Mark } from "../ui/Mark";
import { QuoteForm } from "../ui/QuoteForm";
import { Foot } from "../ui/Foot";

export default function Home() {
  return (
    <div className="sh">
      <header className="sh-top">
        <a className="sh-brand" href="/"><Mark />Sahel</a>
      </header>
      <section className="sh-hero">
        <h1 className="sh-h1">Check a solar quote before you pay.</h1>
        <p className="sh-lede">
          Enter what the supplier quoted. Sahel works out the landed cost in naira with each duty line at today's customs rate,
          and how much electricity the panels will really make in your customer's town after heat and harmattan dust.
        </p>
      </section>
      <QuoteForm />
      <Foot />
    </div>
  );
}
