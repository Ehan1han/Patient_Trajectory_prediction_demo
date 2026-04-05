import React, { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, ReferenceLine, ReferenceArea
} from 'recharts';
import { AlertTriangle, TrendingUp, TrendingDown, Info, Lock } from 'lucide-react';
import { thresholdCurve } from '../data/mockData';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-md shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-slate-700 mb-1">Threshold: {label}th percentile</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-500">{p.name}:</span>
          <span className="font-semibold tabular-nums">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

function ThresholdChart({ title, dataKey, yLabel, color, valueFormatter, threshold, recommended }) {
  return (
    <div className="section-card">
      <div className="section-header">
        <h3 className="section-title">{title}</h3>
      </div>
      <div className="p-3">
        <ResponsiveContainer width="100%" height={130}>
          <LineChart data={thresholdCurve} margin={{ top: 4, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="pct" tick={{ fontSize: 9 }} tickLine={false} axisLine={false}
              label={{ value: 'Percentile', position: 'insideBottomRight', offset: -4, fontSize: 9 }} />
            <YAxis tick={{ fontSize: 9 }} tickLine={false} axisLine={false} width={38}
              tickFormatter={valueFormatter} />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine x={threshold} stroke={color} strokeWidth={2} strokeDasharray="4 4" />
            {recommended && <ReferenceLine x={recommended} stroke="#10b981" strokeWidth={1.5} strokeDasharray="4 4" label={{ value: 'Rec.', position: 'top', fontSize: 8, fill: '#10b981' }} />}
            <ReferenceArea x1={90} x2={100} fill="#fee2e2" fillOpacity={0.4} />
            <Line type="monotone" dataKey={dataKey} name={yLabel} stroke={color} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function EnrichmentTuning() {
  const [threshold, setThreshold] = useState(65);
  const [compareMode, setCompareMode] = useState(false);
  const [thresholdB, setThresholdB] = useState(75);

  const getMetrics = (t) => {
    const point = thresholdCurve.find(d => d.pct === t) || thresholdCurve[t - 50];
    return point || thresholdCurve[15];
  };

  const a = getMetrics(threshold);
  const b = getMetrics(thresholdB);

  const tooRestrictive = threshold >= 88;
  const repWarning = threshold >= 80;

  return (
    <div className="p-4 space-y-4">
      {/* Controls */}
      <div className="section-card">
        <div className="section-header">
          <h2 className="section-title">Threshold Controls</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCompareMode(!compareMode)}
              className={`btn-secondary text-xs ${compareMode ? 'bg-brand-50 border-brand-300 text-brand-700' : ''}`}
            >
              {compareMode ? <Lock className="w-3 h-3" /> : null}
              {compareMode ? 'Compare Mode: ON' : 'Compare Mode'}
            </button>
          </div>
        </div>
        <div className="px-4 py-3">
          <div className="grid grid-cols-2 gap-6">
            {/* Threshold A */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">
                  {compareMode ? 'Threshold A' : 'Risk Score Threshold'}
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold tabular-nums text-brand-600">{threshold}th</span>
                  <span className="text-xs text-slate-400">percentile</span>
                </div>
              </div>
              <input
                type="range" min={50} max={99} value={threshold}
                onChange={e => setThreshold(+e.target.value)}
                className="w-full"
                style={{ accentColor: '#3370e8' }}
              />
              <div className="flex justify-between text-2xs text-slate-400 mt-0.5">
                <span>50th (broader)</span>
                <span>99th (stricter)</span>
              </div>
            </div>

            {/* Threshold B (compare mode) */}
            {compareMode && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Threshold B</label>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold tabular-nums text-purple-600">{thresholdB}th</span>
                    <span className="text-xs text-slate-400">percentile</span>
                  </div>
                </div>
                <input
                  type="range" min={50} max={99} value={thresholdB}
                  onChange={e => setThresholdB(+e.target.value)}
                  className="w-full"
                  style={{ accentColor: '#7c3aed' }}
                />
                <div className="flex justify-between text-2xs text-slate-400 mt-0.5">
                  <span>50th (broader)</span>
                  <span>99th (stricter)</span>
                </div>
              </div>
            )}
          </div>

          {/* Warnings */}
          <div className="mt-3 space-y-1.5">
            {tooRestrictive && (
              <div className="alert-warning">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>Threshold ≥88th percentile reduces eligible cohort below 5,000 patients. Accrual time may exceed 24 months. Consider loosening threshold.</span>
              </div>
            )}
            {repWarning && !tooRestrictive && (
              <div className="alert-warning">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>Representativeness score drops below 60 at this threshold. Diversity and generalizability may be materially affected.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Metrics at current threshold */}
      {compareMode ? (
        <div className="grid grid-cols-5 gap-3">
          {[
            { label: 'Metric', a: 'Threshold A', b: 'Threshold B' },
            { label: 'Eligible N', a: a?.n.toLocaleString(), b: b?.n.toLocaleString(), metric: true },
            { label: 'Event Rate', a: `${(a?.eventRate * 100).toFixed(1)}%`, b: `${(b?.eventRate * 100).toFixed(1)}%`, metric: true },
            { label: 'Uplift vs Baseline', a: `+${a?.uplift.toFixed(1)}%`, b: `+${b?.uplift.toFixed(1)}%`, metric: true },
            { label: 'Accrual (mo/mo)', a: a?.accrual, b: b?.accrual, metric: true },
            { label: 'Rep. Score', a: a?.repScore, b: b?.repScore, metric: true },
          ].slice(1).map((row, i) => (
            <div key={i} className="kpi-card">
              <div className="kpi-label">{row.label}</div>
              <div className="flex gap-3 mt-1">
                <div>
                  <div className="text-2xs text-slate-400">A ({threshold}th)</div>
                  <div className="text-sm font-bold tabular-nums text-brand-600">{row.a}</div>
                </div>
                <div>
                  <div className="text-2xs text-slate-400">B ({thresholdB}th)</div>
                  <div className="text-sm font-bold tabular-nums text-purple-600">{row.b}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-3">
          <div className="kpi-card">
            <div className="kpi-label">Eligible N</div>
            <div className="kpi-value">{a?.n.toLocaleString()}</div>
            <div className="text-2xs text-slate-400">at {threshold}th pctile</div>
          </div>
          <div className="kpi-card border-brand-200">
            <div className="kpi-label">Event Rate</div>
            <div className="kpi-value text-brand-700">{(a?.eventRate * 100).toFixed(1)}%</div>
          </div>
          <div className="kpi-card border-emerald-200">
            <div className="kpi-label">Uplift vs Baseline</div>
            <div className="kpi-value text-emerald-700">+{a?.uplift.toFixed(1)}%</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Monthly Accrual</div>
            <div className="kpi-value">{a?.accrual}</div>
          </div>
          <div className={`kpi-card ${a?.repScore < 60 ? 'border-amber-200' : ''}`}>
            <div className="kpi-label">Rep. Score</div>
            <div className={`kpi-value ${a?.repScore < 60 ? 'text-amber-600' : ''}`}>{a?.repScore}/100</div>
          </div>
        </div>
      )}

      {/* Linked charts */}
      <div className="grid grid-cols-2 gap-3">
        <ThresholdChart
          title="Eligible Cohort Size vs Threshold"
          dataKey="n"
          yLabel="N"
          color="#3370e8"
          valueFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}
          threshold={threshold}
          recommended={65}
        />
        <ThresholdChart
          title="Event Rate & Uplift vs Threshold"
          dataKey="uplift"
          yLabel="Uplift %"
          color="#10b981"
          valueFormatter={v => `+${v.toFixed(0)}%`}
          threshold={threshold}
          recommended={65}
        />
        <ThresholdChart
          title="Monthly Accrual vs Threshold"
          dataKey="accrual"
          yLabel="Accrual/mo"
          color="#f59e0b"
          valueFormatter={v => v}
          threshold={threshold}
          recommended={65}
        />
        <ThresholdChart
          title="Representativeness Score vs Threshold"
          dataKey="repScore"
          yLabel="Rep. Score"
          color="#8b5cf6"
          valueFormatter={v => `${v.toFixed(0)}`}
          threshold={threshold}
          recommended={65}
        />
      </div>

      {/* Recommendation panel */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Recommended Threshold</h3>
          <span className="badge badge-green">65th percentile</span>
        </div>
        <div className="px-4 py-3 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-700 leading-relaxed">
              The <strong>65th percentile threshold</strong> balances event-rate uplift (+153.6% vs. baseline) with
              sufficient cohort retention (88.3% of protocol-eligible patients). Monthly accrual remains feasible at
              ~312/month, supporting a target enrollment of N=3,000 within ~10 months.
            </p>
            <p className="text-xs text-slate-500 leading-relaxed mt-2">
              Increasing beyond the 75th percentile materially reduces generalizability (score &lt;61) without
              proportionate event-rate gain. Thresholds ≥85th are operationally fragile: &gt;36 months to enroll
              at current site capacity.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="alert-success">
              <TrendingUp className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>At 65th pctile: +153.6% event-rate uplift — sufficient for 80% power at HR=0.75 with N=3,000.</span>
            </div>
            <div className="alert-info">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>Current threshold retains representativeness score ≥74, acceptable for regulatory submission.</span>
            </div>
            <div className="alert-warning">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>Age group 50–59 retention drops 6.3 pp at this threshold. Consider sensitivity analysis by age stratum.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
