"use client";

// Line chart for price history (Steam vs Instant Gaming).
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { PriceEntry } from "@/types/game";

type ChartPoint = {
  date: string;
  steam?: number;
  instant?: number;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("de-CH", {
    day: "2-digit",
    month: "2-digit",
  });
}

// Build chart data from price history entries.
function buildChartData(history: PriceEntry[]): ChartPoint[] {
  const points = new Map<string, ChartPoint>();

  history.forEach((entry) => {
    const iso = entry.checkedAt.toDate().toISOString();
    const key = iso.slice(0, 10);
    const current = points.get(key) ?? { date: formatDate(iso) };
    if (entry.platform === "steam") current.steam = entry.priceCHF;
    if (entry.platform === "instant") current.instant = entry.priceCHF;
    points.set(key, current);
  });

  return Array.from(points.entries())
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([, value]) => value);
}

export default function PriceChart({ history }: { history: PriceEntry[] }) {
  const data = buildChartData(history);

  if (!data.length) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
        Noch keine Preis-Historie vorhanden.
      </div>
    );
  }

  return (
    <div className="h-72 rounded-xl border border-slate-800 bg-slate-900 p-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="date" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip
            contentStyle={{
              background: "#0f172a",
              border: "1px solid #1e293b",
              borderRadius: 12,
            }}
            labelStyle={{ color: "#e2e8f0" }}
          />
          <Legend />
          <Line type="monotone" dataKey="steam" name="Steam" stroke="#38bdf8" strokeWidth={2} />
          <Line type="monotone" dataKey="instant" name="Instant Gaming" stroke="#f472b6" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
