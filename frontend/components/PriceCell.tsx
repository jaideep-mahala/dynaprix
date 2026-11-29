type PriceCellProps = { date: string; currentPrice?: number; recommendedPrice?: number; reason?: string };

export function PriceCell({ date, currentPrice, recommendedPrice, reason }: PriceCellProps) {
  return (
    <div className="card" aria-label={`Price for ${date}`}>
      <span className="muted">{date}</span>
      <strong>{recommendedPrice === undefined ? "—" : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(recommendedPrice)}</strong>
      <span className="muted">{currentPrice === undefined ? "Awaiting data" : `Current ${currentPrice}`}{reason ? ` · ${reason}` : ""}</span>
    </div>
  );
}
