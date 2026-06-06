"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

type ChartProps = {
  data: {
    yolo: {
      detectionTrend: Array<{ index: number; frame: string; detections: number }>;
      trainingComparison: Array<{ run: string; precision: number | null; recall: number | null; map50: number | null; detections: number | null }>;
    };
    liveMetrics: {
      laneDensities: Array<{ lane: string; vehicles: number }>;
    };
  };
};

const tooltipStyle = {
  background: "#071525",
  border: "1px solid rgba(48,217,255,0.28)",
  borderRadius: 8,
  color: "#f4fbff"
};

export function AnalyticsCharts({ data }: ChartProps) {
  const trend = data.yolo.detectionTrend ?? [];
  const comparison = data.yolo.trainingComparison ?? [];
  const lanes = data.liveMetrics.laneDensities ?? [];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="glass-panel rounded-lg p-5">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-white">YOLO detection trend</h3>
          <p className="text-sm text-slate-400">Parsed from the v3 model test CSV. No values are synthesized.</p>
        </div>
        {trend.length ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid stroke="rgba(142,168,187,0.14)" />
                <XAxis dataKey="index" stroke="#8ea8bb" tick={{ fontSize: 12 }} />
                <YAxis stroke="#8ea8bb" tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} labelFormatter={(value) => `Frame index ${value}`} />
                <Line type="monotone" dataKey="detections" stroke="#5cff9d" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <Fallback>No detection CSV data available yet.</Fallback>
        )}
      </div>

      <div className="glass-panel rounded-lg p-5">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-white">Training run comparison</h3>
          <p className="text-sm text-slate-400">Initial run vs v3 trained model summary.</p>
        </div>
        {comparison.length ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparison}>
                <CartesianGrid stroke="rgba(142,168,187,0.14)" />
                <XAxis dataKey="run" stroke="#8ea8bb" tick={{ fontSize: 12 }} />
                <YAxis stroke="#8ea8bb" tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <Bar dataKey="precision" fill="#30d9ff" radius={[4, 4, 0, 0]} />
                <Bar dataKey="recall" fill="#5cff9d" radius={[4, 4, 0, 0]} />
                <Bar dataKey="map50" fill="#ffd166" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <Fallback>No training summary available yet.</Fallback>
        )}
      </div>

      <div className="glass-panel rounded-lg p-5 lg:col-span-2">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-white">Live ASTA lane density snapshot</h3>
          <p className="text-sm text-slate-400">Read from `metrics/live_metrics.json` after the adaptive controller reached step 299.</p>
        </div>
        {lanes.length ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={lanes}>
                <CartesianGrid stroke="rgba(142,168,187,0.14)" />
                <XAxis dataKey="lane" stroke="#8ea8bb" tick={{ fontSize: 12 }} />
                <YAxis stroke="#8ea8bb" tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="vehicles" fill="#5cff9d" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <Fallback>No live metrics JSON available yet.</Fallback>
        )}
      </div>
    </div>
  );
}

function Fallback({ children }: { children: React.ReactNode }) {
  return <div className="rounded-md border border-dashed border-slate-600 p-8 text-center text-slate-400">{children}</div>;
}
