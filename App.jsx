import { useState, useEffect } from "react";
import StationCard from "./components/StationCard";
import { coastlineIndex } from "./utils/coastline";
import "./App.css";

const BASE = "https://opendata-download-ocobs.smhi.se/api/version/1.0";
const WATER_LEVEL_PARAM = 6;

export default function App() {
  const [stations, setStations] = useState([]);
  const [readings, setReadings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("name");

  useEffect(() => {
    async function fetchStations() {
      try {
        const res = await fetch(`${BASE}/parameter/${WATER_LEVEL_PARAM}.json`);
        const data = await res.json();
        const stationList = data.station.map((s) => ({
          id: s.key,
          name: s.title.includes(" - ") ? s.title.split(" - ")[1] : s.title,
          latitude: s.latitude,
          longitude: s.longitude,
          active: s.active,
        }));
        setStations(stationList);
        await fetchLatestReadings(stationList);
      } catch (e) {
        setError("Could not load station data from SMHI.");
        setLoading(false);
      }
    }
    fetchStations();
  }, []);

  async function fetchLatestReadings(stationList) {
    const results = {};
    await Promise.allSettled(
      stationList.slice(0, 60).map(async (station) => {
        try {
          const res = await fetch(
            `${BASE}/parameter/${WATER_LEVEL_PARAM}/station/${station.id}/period/latest-day/data.json`
          );
          if (!res.ok) return;
          const data = await res.json();
          const values = data.value || [];
          if (values.length > 0) {
            const last = values[values.length - 1];
            results[station.id] = {
              value: parseFloat(last.value),
              date: new Date(last.date),
              quality: last.quality,
              unit: data.parameter?.unit || "m",
            };
          }
        } catch (_) {}
      })
    );
    setReadings(results);
    setLoading(false);
  }

  const withReadings = stations.filter((s) => readings[s.id]);
  const allValues = withReadings.map((s) => readings[s.id].value);
  const maxVal = allValues.length ? Math.max(...allValues) : null;
  const minVal = allValues.length ? Math.min(...allValues) : null;
  const avgVal = allValues.length
    ? allValues.reduce((a, b) => a + b, 0) / allValues.length
    : null;

  const filtered = withReadings
    .filter((s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      String(s.id).includes(search)
    )
    .sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name, "sv");
      if (sort === "high") return readings[b.id].value - readings[a.id].value;
      if (sort === "low") return readings[a.id].value - readings[b.id].value;
      if (sort === "coast")
        return coastlineIndex(a.latitude, a.longitude) - coastlineIndex(b.latitude, b.longitude);
      return 0;
    });

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="header-title">
            <span className="header-dot" />
            <h1>SMHI Vattenstånd</h1>
          </div>
          <p className="header-sub">Water level — latest daily readings across Swedish stations</p>
        </div>
      </header>

      <div className="stats-bar">
        {[
          { label: "Stations", value: withReadings.length },
          { label: "Highest", value: maxVal != null ? `${maxVal.toFixed(2)} m` : "—" },
          { label: "Average", value: avgVal != null ? `${avgVal.toFixed(2)} m` : "—" },
          { label: "Lowest", value: minVal != null ? `${minVal.toFixed(2)} m` : "—" },
        ].map(({ label, value }) => (
          <div key={label} className="stat">
            <span className="stat-label">{label}</span>
            <span className="stat-value">{value}</span>
          </div>
        ))}
      </div>

      <div className="controls">
        <input
          className="search"
          placeholder="Search station name or ID…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="sort-group">
          {[
            { key: "name", label: "A–Z" },
            { key: "high", label: "Highest" },
            { key: "low", label: "Lowest" },
            { key: "coast", label: "Coastline" },
          ].map(({ key, label }) => (
            <button
              key={key}
              className={`sort-btn ${sort === key ? "active" : ""}`}
              onClick={() => setSort(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <div className="grid">
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="skeleton-card" style={{ animationDelay: `${i * 0.04}s` }} />
          ))}
        </div>
      ) : (
        <>
          <p className="result-count">{filtered.length} stations</p>
          <div className="grid">
            {filtered.map((station) => (
              <StationCard
                key={station.id}
                station={station}
                reading={readings[station.id]}
                min={minVal}
                max={maxVal}
              />
            ))}
          </div>
        </>
      )}

      <footer className="footer">
        Data: <a href="https://opendata.smhi.se" target="_blank" rel="noreferrer">SMHI Open Data</a> · Hydrological Observations
      </footer>
    </div>
  );
}
