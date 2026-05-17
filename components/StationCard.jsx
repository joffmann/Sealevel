export default function StationCard({ station, reading, min, max }) {
  const range = max - min || 1;
  const pct = Math.round(((reading.value - min) / range) * 100);

  const barColor =
    pct > 66 ? "#f85149" : pct > 33 ? "#d29922" : "#3fb950";

  const formatted = new Intl.DateTimeFormat("sv-SE", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(reading.date);

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-name">{station.name}</span>
        <span className="card-id">#{station.id}</span>
      </div>
      <div className="card-value">
        {reading.value.toFixed(2)}
        <span className="card-unit"> {reading.unit}</span>
      </div>
      <div className="card-bar-track">
        <div
          className="card-bar-fill"
          style={{ width: `${pct}%`, background: barColor }}
        />
      </div>
      <div className="card-footer">
        <span className="card-date">{formatted}</span>
        {!station.active && <span className="card-inactive">inactive</span>}
      </div>
    </div>
  );
}
