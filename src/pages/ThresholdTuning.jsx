import React, { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, ReferenceLine, ReferenceArea
} from 'recharts';
import {
  AlertTriangle, TrendingUp, Info, CheckCircle2,
  Target, Sliders, Zap, Scale, BarChart2
} from 'lucide-react';
import { thresholdCurve } from '../data/mockData';

/* ─── Helpers ──────────────────────────────────────────────────────────────── */

function getPctMetrics(pct) {
  return thresholdCurve.find(d => d.pct === pct) || thresholdCurve[pct - 50] || thresholdCurve[15];
}

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}th pctile</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color || p.stroke }} />
          <span className="text-slate-500">{p.name}:</span>
          <span className="font-semibold tabular-nums">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

function MetricKpi({ label, value, unit, color, sub, warn }) {
  return (
    <div className={`kpi-card ${warn ? 'border-amber-200 bg-amber-50/20' : color === 'brand' ? 'border-brand-200 bg-brand-50/20' : ''}`}>
      <div className="kpi-label">{label}</div>
      <div className={`kpi-value ${warn ? 'text-amber-600' : color === 'brand' ? 'text-brand-700' : color === 'green' ? 'text-emerald-700' : ''}`}>
        {value}<span className="text-xs font-normal text-slate-400 ml-0.5">{unit}</span>
      </div>
      {sub && <div className="text-2xs text-slate-400 mt-0.5">{sub}</div>}
    </div>
  );
}

/* ─── 1. GLOBAL THRESHOLD MODE ───────────────────────────────────────────── */

function GlobalMode() {
  const [threshold, setThreshold] = useState(65);
  const a = getPctMetrics(threshold);

  return (
    <div className="p-5 space-y-5 max-w-[1200px] mx-auto">
      {/* Slider */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Global Threshold</h3>
        </div>
        <div className="px-5 py-4">
          <div className="max-w-2xl">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700">Risk Score Threshold</label>
              <span className="text-2xl font-bold tabular-nums text-brand-600">
                {threshold}<span className="text-sm font-normal text-slate-400">th pctile</span>
              </span>
            </div>
            <input
              type="range" min={50} max={99} value={threshold}
              onChange={e => setThreshold(+e.target.value)}
              className="w-full" style={{ accentColor: '#3370e8' }}
            />
            <div className="flex justify-between text-2xs text-slate-400 mt-0.5">
              <span>50th — broader</span><span>99th — stricter</span>
            </div>
          </div>
          {/* Warnings */}
          <div className="mt-3 space-y-1">
            {threshold >= 88 && (
              <div className="alert-warning"><AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" /><span>Threshold ≥88th pctile — N drops below 5,000. Consider feasibility carefully.</span></div>
            )}
            {threshold >= 80 && threshold < 88 && (
              <div className="alert-warning"><AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" /><span>Representativeness score below 60 — generalizability materially affected.</span></div>
            )}
            {threshold <= 65 && (
              <div className="alert-success"><CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" /><span>Threshold within recommended range. Event uplift strong, representativeness acceptable.</span></div>
            )}
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-3">
        <MetricKpi label="Enriched N" value={a?.n.toLocaleString()} sub={`at ${threshold}th pctile`} />
        <MetricKpi label="Event Rate" value={`${(a?.eventRate * 100).toFixed(1)}`} unit="%" color="brand" />
        <MetricKpi label="Uplift vs Baseline" value={`+${a?.uplift.toFixed(0)}`} unit="%" color="green" />
        <MetricKpi label="Rep. Score" value={a?.repScore} unit="/100" warn={a?.repScore < 65} />
      </div>

      {/* Three linked charts */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { title: 'Cohort Size vs Threshold', key: 'n', color: '#3370e8', fmt: v => `${(v / 1000).toFixed(0)}k` },
          { title: 'Event Rate / Uplift vs Threshold', key: 'eventRate', color: '#10b981', fmt: v => `${(v * 100).toFixed(1)}%` },
          { title: 'Representativeness vs Threshold', key: 'repScore', color: '#8b5cf6', fmt: v => v },
        ].map(chart => (
          <div key={chart.title} className="section-card">
            <div className="section-header"><h3 className="section-title">{chart.title}</h3></div>
            <div className="p-3">
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={thresholdCurve} margin={{ top: 4, right: 10, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="pct" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 9 }} tickLine={false} axisLine={false} width={36} tickFormatter={chart.fmt} />
                  <Tooltip content={<ChartTooltip />} />
                  <ReferenceArea x1={88} x2={100} fill="#fee2e2" fillOpacity={0.35} />
                  <ReferenceLine
                    x={65} stroke="#10b981" strokeWidth={1} strokeDasharray="3 3"
                    label={{ value: 'Rec.', position: 'top', fontSize: 8, fill: '#10b981' }}
                  />
                  <ReferenceLine x={threshold} stroke={chart.color} strokeWidth={2} strokeDasharray="5 3" />
                  <Line type="monotone" dataKey={chart.key} name={chart.title} stroke={chart.color} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>

      {/* Recommendation */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Analysis & Recommendation</h3>
          <span className="badge badge-green">Recommended: 65th pctile</span>
        </div>
        <div className="px-5 py-4 grid grid-cols-2 gap-6">
          <div>
            <p className="text-xs text-slate-700 leading-relaxed">
              The <strong>65th percentile threshold</strong> balances event-rate uplift (+153.6% vs. baseline)
              with cohort retention (88.3% of eligible patients). Representativeness score remains at 74/100
              — within acceptable bounds for regulatory submission.
            </p>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Beyond the 75th percentile, generalizability drops below 61 without proportionate uplift gain.
              Thresholds ≥88th are operationally fragile.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="alert-success"><TrendingUp className="w-3.5 h-3.5 flex-shrink-0" /><span>+153.6% event-rate uplift — sufficient for 80% power at HR=0.75 with N=3,000.</span></div>
            <div className="alert-info"><Info className="w-3.5 h-3.5 flex-shrink-0" /><span>Rep. score 74/100 — acceptable for regulatory submission.</span></div>
            <div className="alert-warning"><AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" /><span>Age 50–59 retention −6.3pp. Consider pre-specified sensitivity analysis by age stratum.</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── 2. TARGET-DRIVEN MODE ──────────────────────────────────────────────── */

const OBJECTIVES = [
  { id: 'event_rate', label: 'Achieve event-rate uplift ≥ X%', icon: TrendingUp, color: 'text-emerald-600' },
  { id: 'cohort_n', label: 'Reach enriched cohort N = X', icon: Target, color: 'text-brand-600' },
  { id: 'rep_score', label: 'Keep generalizability score above X', icon: BarChart2, color: 'text-teal-600' },
];

const TARGETS = {
  event_rate: { label: 'Min uplift (%)', default: 100, unit: '%', optPct: 69, reason: 'Threshold 69th pctile achieves +117% event-rate uplift, exceeding the 100% target while retaining 32,800 patients.' },
  cohort_n:   { label: 'Target N', default: 28000, unit: 'pts', optPct: 68, reason: 'Threshold 68th pctile yields N≈28,400, matching the target N while delivering +110% uplift.' },
  rep_score:  { label: 'Min rep. score', default: 75, unit: '/100', optPct: 62, reason: 'Threshold 62nd pctile maintains a representativeness score of 78/100, above the 75-point floor.' },
};

function TargetDrivenMode() {
  const [objective, setObjective] = useState('event_rate');
  const [generated, setGenerated] = useState(true);

  const tgt = TARGETS[objective];
  const m = getPctMetrics(tgt.optPct);

  return (
    <div className="p-5 space-y-5 max-w-[1200px] mx-auto">
      {/* Objective selector */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Optimization Objective</h3>
          <button onClick={() => setGenerated(true)} className="btn-primary text-xs">
            <Zap className="w-3 h-3" />Find Optimal Threshold
          </button>
        </div>
        <div className="px-5 py-4 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {OBJECTIVES.map(o => {
              const Icon = o.icon;
              const active = objective === o.id;
              return (
                <button
                  key={o.id}
                  onClick={() => { setObjective(o.id); setGenerated(false); }}
                  className={`flex items-center gap-3 p-4 rounded-lg border text-left transition-colors ${
                    active ? 'border-brand-400 bg-brand-50 ring-2 ring-brand-200' : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-brand-600' : 'text-slate-400'}`} />
                  <span className={`text-xs font-medium leading-tight ${active ? 'text-brand-700' : 'text-slate-600'}`}>{o.label}</span>
                </button>
              );
            })}
          </div>

          {/* Target value */}
          <div className="flex items-center gap-4">
            <label className="text-xs font-medium text-slate-600">{tgt.label}:</label>
            <input
              type="number" defaultValue={tgt.default}
              className="w-24 text-sm font-bold border border-brand-300 rounded px-2 py-1.5 tabular-nums text-brand-700 focus:outline-none focus:ring-1 focus:ring-brand-400"
            />
            <span className="text-xs text-slate-400">{tgt.unit}</span>
          </div>
        </div>
      </div>

      {generated && (
        <>
          {/* Result panel */}
          <div className="section-card border-emerald-200">
            <div className="section-header bg-emerald-50/30">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <h3 className="section-title text-emerald-800">Optimal Threshold Found</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="badge badge-green text-sm font-bold">{tgt.optPct}th percentile</span>
                <button className="btn-primary text-xs">Apply to Study</button>
              </div>
            </div>
            <div className="px-5 py-4 grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-slate-700 leading-relaxed">{tgt.reason}</p>
              </div>
              <div className="space-y-1.5">
                <div className="alert-success"><TrendingUp className="w-3.5 h-3.5 flex-shrink-0" /><span>Objective met with margin. Primary target satisfied.</span></div>
                <div className="alert-info"><Info className="w-3.5 h-3.5 flex-shrink-0" /><span>All constraints within acceptable bounds.</span></div>
              </div>
            </div>
          </div>

          {/* Outcome KPIs */}
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'Enriched N', val: m?.n.toLocaleString(), status: 'good', note: 'Adequate' },
              { label: 'Event Rate', val: `${(m?.eventRate * 100).toFixed(1)}%`, status: 'good', note: '↑ vs baseline' },
              { label: 'Uplift', val: `+${m?.uplift.toFixed(0)}%`, status: 'good', note: 'Target met' },
              { label: 'Rep. Score', val: `${m?.repScore}/100`, status: m?.repScore >= 70 ? 'good' : 'warn', note: m?.repScore >= 70 ? 'Acceptable' : 'Monitor' },
            ].map((r, i) => (
              <div key={i} className={`kpi-card ${r.status === 'good' ? 'border-emerald-200' : 'border-amber-200'}`}>
                <div className="kpi-label">{r.label}</div>
                <div className={`kpi-value ${r.status === 'good' ? 'text-emerald-700' : 'text-amber-600'}`}>{r.val}</div>
                <div className={`text-2xs mt-0.5 ${r.status === 'good' ? 'text-emerald-500' : 'text-amber-500'}`}>{r.note}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ─── TOP-LEVEL ───────────────────────────────────────────────────────────── */

const MODES = [
  { id: 'global', label: 'Global Threshold', icon: Sliders },
  { id: 'target', label: 'Target-Driven', icon: Target },
];

export default function ThresholdTuning() {
  const [mode, setMode] = useState('global');

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Top mode selector bar */}
      <div className="bg-white border-b border-slate-200 px-4 flex-shrink-0">
        <div className="flex items-center gap-0 h-11">
          <div className="flex items-center gap-1.5 mr-4 flex-shrink-0">
            <Sliders className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-semibold text-slate-600">Threshold Tuning</span>
          </div>
          <div className="h-5 w-px bg-slate-200 mr-4" />

          {/* Mode tabs — just two */}
          {MODES.map(m => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`flex items-center gap-1.5 px-4 h-full text-xs font-medium border-b-2 transition-colors ${
                  mode === m.id
                    ? 'border-brand-600 text-brand-700'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode content */}
      <div className="flex-1 overflow-y-auto">
        {mode === 'global' && <GlobalMode />}
        {mode === 'target' && <TargetDrivenMode />}
      </div>
    </div>
  );
}
