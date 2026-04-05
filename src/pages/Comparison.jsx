import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { scenarios } from '../data/mockData';
import { TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle2 } from 'lucide-react';

function DeltaChip({ a, b, higher = 'good', format = v => v }) {
  const diff = b - a;
  const pct = ((diff / Math.abs(a)) * 100).toFixed(1);
  const good = higher === 'good' ? diff > 0 : diff < 0;
  const neutral = Math.abs(diff / a) < 0.01;
  if (neutral) return <span className="badge badge-slate flex items-center gap-0.5"><Minus className="w-2.5 h-2.5" /> No change</span>;
  return (
    <span className={`badge flex items-center gap-0.5 ${good ? 'badge-green' : 'badge-red'}`}>
      {good ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
      {diff > 0 ? '+' : ''}{format(diff)} ({diff > 0 ? '+' : ''}{pct}%)
    </span>
  );
}

const comparisonChartData = scenarios.map(s => ({
  label: s.id === 'baseline' ? 'Baseline' : `${s.threshold}th pctile`,
  n: s.n,
  eventRate: s.eventRate,
  accrualTime: s.timeToEnroll,
  generalizability: s.generalizability,
  color: s.color,
}));

export default function Comparison() {
  const [pinA, setPinA] = useState('baseline');
  const [pinB, setPinB] = useState('enriched65');

  const scenA = scenarios.find(s => s.id === pinA);
  const scenB = scenarios.find(s => s.id === pinB);

  const metrics = [
    { label: 'Eligible N', keyA: scenA?.n, keyB: scenB?.n, format: v => v.toLocaleString(), higher: 'good', note: 'Larger N = more power and faster accrual' },
    { label: 'Event Rate', keyA: scenA?.eventRate, keyB: scenB?.eventRate, format: v => `${v}%`, higher: 'good', note: 'Higher event rate = better endpoint yield' },
    { label: 'Monthly Accrual', keyA: scenA?.accrualMonthly, keyB: scenB?.accrualMonthly, format: v => `${v}/mo`, higher: 'good', note: '' },
    { label: 'Time to Enroll', keyA: scenA?.timeToEnroll, keyB: scenB?.timeToEnroll, format: v => `${v} mo`, higher: 'bad', note: 'Lower = faster trial completion' },
    { label: 'Generalizability', keyA: scenA?.generalizability, keyB: scenB?.generalizability, format: v => `${v}/100`, higher: 'good', note: 'Higher = more representative cohort' },
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Scenario selector */}
      <div className="section-card">
        <div className="section-header">
          <h2 className="section-title">Comparison Workspace</h2>
        </div>
        <div className="px-4 py-3 flex items-center gap-4">
          <div className="flex-1">
            <label className="text-2xs font-semibold text-slate-400 uppercase tracking-wide mb-1 block">Scenario A</label>
            <div className="flex gap-2 flex-wrap">
              {scenarios.map(s => (
                <button
                  key={s.id}
                  onClick={() => setPinA(s.id)}
                  className={`px-2.5 py-1.5 rounded border text-xs font-medium transition-colors ${pinA === s.id ? 'text-white border-transparent' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                  style={pinA === s.id ? { background: s.color, borderColor: s.color } : {}}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div className="text-slate-300 text-xl font-light">vs</div>
          <div className="flex-1">
            <label className="text-2xs font-semibold text-slate-400 uppercase tracking-wide mb-1 block">Scenario B</label>
            <div className="flex gap-2 flex-wrap">
              {scenarios.map(s => (
                <button
                  key={s.id}
                  onClick={() => setPinB(s.id)}
                  className={`px-2.5 py-1.5 rounded border text-xs font-medium transition-colors ${pinB === s.id ? 'text-white border-transparent' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                  style={pinB === s.id ? { background: s.color, borderColor: s.color } : {}}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-side summary cards */}
      <div className="grid grid-cols-2 gap-4">
        {[scenA, scenB].map((s, idx) => (
          <div key={idx} className="section-card" style={{ borderTopColor: s.color, borderTopWidth: 3 }}>
            <div className="p-4">
              <h3 className="text-sm font-semibold text-slate-800 mb-3">{s.label}</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="kpi-card">
                  <div className="kpi-label">Eligible N</div>
                  <div className="kpi-value text-lg">{s.n.toLocaleString()}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Event Rate</div>
                  <div className="kpi-value text-lg">{s.eventRate}%</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Monthly Accrual</div>
                  <div className="kpi-value text-lg">{s.accrualMonthly}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Generalizability</div>
                  <div className={`kpi-value text-lg ${s.generalizability < 65 ? 'text-amber-600' : ''}`}>{s.generalizability}/100</div>
                </div>
              </div>
              {s.generalizability < 65 && (
                <div className="mt-2 alert-warning">
                  <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                  <span>Generalizability score &lt;65 — borderline for regulatory review.</span>
                </div>
              )}
              {s.timeToEnroll > 20 && (
                <div className="mt-2 alert-warning">
                  <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                  <span>Enrollment may exceed 20 months — feasibility at risk.</span>
                </div>
              )}
              {s.eventRate >= 7 && s.generalizability >= 70 && (
                <div className="mt-2 alert-success">
                  <CheckCircle2 className="w-3 h-3 flex-shrink-0 mt-0.5" />
                  <span>Favorable: strong event rate with acceptable representativeness.</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Metric comparison table */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Metric Comparison</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Metric</th>
                <th>{scenA.label}</th>
                <th>{scenB.label}</th>
                <th>Change (A → B)</th>
                <th>Interpretation</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map((m, i) => (
                <tr key={i}>
                  <td className="font-semibold text-slate-700">{m.label}</td>
                  <td className="tabular-nums">{m.format(m.keyA)}</td>
                  <td className="tabular-nums font-semibold">{m.format(m.keyB)}</td>
                  <td><DeltaChip a={m.keyA} b={m.keyB} higher={m.higher} format={m.format} /></td>
                  <td className="text-2xs text-slate-400 italic">{m.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* All-scenarios chart */}
      <div className="grid grid-cols-2 gap-3">
        <div className="section-card">
          <div className="section-header">
            <h3 className="section-title">N vs Event Rate Across Scenarios</h3>
          </div>
          <div className="p-3">
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={comparisonChartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 9 }} tickLine={false} axisLine={false}
                  tickFormatter={v => `${(v / 1000).toFixed(0)}k`} width={30} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 9 }} tickLine={false} axisLine={false}
                  tickFormatter={v => `${v}%`} width={25} />
                <Tooltip />
                <Bar yAxisId="left" dataKey="n" name="Eligible N" fill="#94a3b8" radius={[2, 2, 0, 0]} />
                <Bar yAxisId="right" dataKey="eventRate" name="Event Rate %" fill="#3370e8" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="section-card">
          <div className="section-header">
            <h3 className="section-title">Generalizability vs Enrollment Time</h3>
          </div>
          <div className="p-3">
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={comparisonChartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} width={30} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 9 }} tickLine={false} axisLine={false}
                  tickFormatter={v => `${v}mo`} width={30} />
                <Tooltip />
                <Bar yAxisId="left" dataKey="generalizability" name="Rep. Score" fill="#8b5cf6" radius={[2, 2, 0, 0]} />
                <Bar yAxisId="right" dataKey="accrualTime" name="Enroll time (mo)" fill="#f59e0b" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
