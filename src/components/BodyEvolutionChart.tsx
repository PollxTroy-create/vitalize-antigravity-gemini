import { useState } from "react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "../lib/utils";
import type { BodyHistoryPoint } from "../lib/types";

const charts = [
  { key: "peso", label: "Peso", unit: "kg", color: "var(--color-chart-1)" },
  { key: "pgc", label: "Gordura corporal", unit: "%", color: "var(--color-chart-3)" },
  { key: "visceral", label: "Gordura visceral", unit: "nível", color: "var(--color-chart-2)" },
  { key: "musculo", label: "Massa muscular", unit: "kg", color: "var(--color-primary)" },
] as const;

function ChartTooltip({ active, payload, label, unit }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-[12px] shadow-md">
      <p className="font-medium text-foreground">{label}</p>
      <p className="tabular text-muted-foreground">
        {payload[0].value} {unit}
      </p>
    </div>
  );
}

export function BodyEvolutionChart({ history }: { history?: BodyHistoryPoint[] }) {
  const [active, setActive] = useState<(typeof charts)[number]["key"]>("peso");
  
  if (!history || history.length < 2) {
    return null; // Don't show chart if no history to compare
  }

  const cfg = charts.find((c) => c.key === active)!;

  const first = history[0];
  const last = history[history.length - 1];

  const buildEvolution = (key: keyof BodyHistoryPoint, label: string, isLowerBetter: boolean, unit: string) => {
    const fVal = first[key] as number | undefined;
    const lVal = last[key] as number | undefined;
    if (fVal === undefined || lVal === undefined) return null;
    
    const diff = lVal - fVal;
    const good = isLowerBetter ? diff <= 0 : diff >= 0;
    const symbol = diff > 0 ? "+" : "";
    
    return {
      label,
      good,
      delta: `${symbol}${diff.toFixed(1)}${unit}`,
      from: fVal.toFixed(1),
      to: lVal.toFixed(1)
    };
  };

  const evolution = [
    buildEvolution("peso", "Peso", true, "kg"),
    buildEvolution("pgc", "Gordura", true, "%"),
    buildEvolution("visceral", "Visceral", true, ""),
    buildEvolution("musculo", "Músculo", false, "kg"),
  ].filter(Boolean) as { label: string; good: boolean; delta: string; from: string; to: string }[];

  const availableCharts = charts.filter(c => history.some(h => h[c.key] !== undefined));

  return (
    <div className="flex flex-col gap-6">
      {/* Evolution Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {evolution.map((e) => (
          <div
            key={e.label}
            className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
          >
            <p className="font-sans text-[12px] text-muted-foreground">{e.label}</p>
            <p
              className={cn(
                "mt-1.5 inline-flex items-center gap-1 font-display text-[20px] font-semibold",
                e.good ? "text-good" : "text-warn"
              )}
            >
              {e.good ? <ArrowDown className="h-[18px] w-[18px]" /> : <ArrowUp className="h-[18px] w-[18px]" />}
              {e.delta}
            </p>
            <p className="mt-1 font-sans text-[11px] tabular-nums text-muted-foreground">
              {e.from} → {e.to}
            </p>
          </div>
        ))}
      </div>

      {/* Interactive Chart */}
      <div className="rounded-3xl border border-border/70 bg-card p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-[20px] font-semibold text-foreground">
              Evolução Corporal
            </h3>
            <p className="font-sans text-[13px] text-muted-foreground">
              {first.date} → {last.date}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {availableCharts.map((c) => (
              <button
                key={c.key}
                onClick={() => setActive(c.key)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 font-sans text-[13px] font-medium transition-all duration-200 active:scale-95",
                  active === c.key
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/70"
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
              <defs>
                <linearGradient id="gradEvolution" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={cfg.color} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={cfg.color} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
                tickLine={false}
                axisLine={false}
                domain={["dataMin - 2", "dataMax + 2"]}
              />
              <Tooltip content={<ChartTooltip unit={cfg.unit} />} />
              <Area
                type="monotone"
                dataKey={active}
                stroke={cfg.color}
                strokeWidth={2.5}
                fill="url(#gradEvolution)"
                dot={{ r: 3, fill: cfg.color, strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
