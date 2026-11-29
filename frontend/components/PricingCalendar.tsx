const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function PricingCalendar() {
  return (
    <section className="panel" aria-label="Pricing calendar">
      <h2>Upcoming room nights</h2>
      <p className="muted">Calendar prices will display after a property, inventory, and recommendations are available.</p>
      <div className="cards">
        {days.map((day) => <article className="card" key={day}><span className="muted">{day}</span><strong>—</strong><span className="muted">No price</span></article>)}
      </div>
    </section>
  );
}
