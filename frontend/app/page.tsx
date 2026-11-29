import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <div className="eyebrow">Revenue workspace</div>
      <h1>Make every room night count.</h1>
      <p>Keep an eye on demand, market rates, and pricing decisions for your property.</p>
      <section className="cards" aria-label="Performance summary">
        <article className="card"><span className="muted">Occupancy forecast</span><strong>—</strong><span className="muted">Connect booking data to begin</span></article>
        <article className="card"><span className="muted">Average daily rate</span><strong>—</strong><span className="muted">No performance data yet</span></article>
        <article className="card"><span className="muted">Recommendations</span><strong>0</strong><span className="muted">Awaiting your first forecast</span></article>
      </section>
      <section className="panel">
        <h2>Get started</h2>
        <p>Set up a property, then validate a booking export to prepare your pricing calendar.</p>
        <div className="links">
          <Link className="button" href="/onboarding">Set up property</Link>
          <Link className="button secondary" href="/calendar">Open pricing calendar</Link>
        </div>
      </section>
    </>
  );
}
