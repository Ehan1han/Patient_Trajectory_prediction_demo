import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import {
  TrendingUp, AlertTriangle, Info, ChevronRight, ChevronDown, ChevronUp,
  Activity, Sliders, Users, Scale, Layers, CheckCircle2
} from 'lucide-react';
import {
  studyMeta, funnelData, cumulativeIncidence, subgroupRetention, endpoints
} from '../data/mockData';

/* ─── Tooltip ──────────────────────────────────────────────────────────────── */

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-md shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-slate-700 mb-1">Month {label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-500">{p.name}:</span>
          <span className="font-semibold tabular-nums">{(p.value * 100).toFixed(2)}%</span>
        </div>
      ))}
    </div>
  );
};

/* ─── Funnel ───────────────────────────────────────────────────────────────── */

function FunnelViz({ data }) {
  const max = data[0].n;
  return (
    <div className="space-y-1">
      {data.map((d, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="w-36 text-right text-xs text-slate-500 truncate flex-shrink-0">{d.stage}</div>
          <div className="flex-1 relative h-6">
            <div
              className={`absolute inset-y-0 left-0 rounded transition-all ${
                i === data.length - 1 ? 'bg-brand-500' : i === data.length - 2 ? 'bg-brand-300' : 'bg-slate-200'
              }`}
              style={{ width: `${(d.n / max) * 100}%` }}
            />
            <div className="absolute inset-y-0 left-2 flex items-center">
              <span className={`text-xs font-semibold tabular-nums ${i === data.length - 1 ? 'text-white' : 'text-slate-600'}`}>
                {d.n.toLocaleString()}
              </span>
            </div>
          </div>
          <div className="w-12 text-right text-xs tabular-nums text-slate-400 flex-shrink-0">{d.pct}%</div>
        </div>
      ))}
    </div>
  );
}

/* ─── Endpoint Feasibility helpers ─────────────────────────────────────────── */

function FeasibilityTag({ ep }) {
  if (ep.caution && ep.caution.includes('Very low'))
    return <span className="badge badge-red flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> At Risk</span>;
  if (ep.caution)
    return <span className="badge badge-amber flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Caution</span>;
  return <span className="badge badge-green flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Feasible</span>;
}

function CompletenessMeter({ value }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${value >= 85 ? 'bg-emerald-400' : value >= 70 ? 'bg-amber-400' : 'bg-red-400'}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-2xs tabular-nums text-slate-500 w-7">{value}%</span>
    </div>
  );
}

/* ─── OVERVIEW ─────────────────────────────────────────────────────────────── */

export default function Overview({ setPage }) {

  return (
    <div className="p-5 space-y-5 max-w-[1200px] mx-auto">


      {/* ── 1. Study Snapshot ───────────────────────────────────────────────── */}
      <div className="section-card">
        <div className="section-header">
          <div className="flex items-center gap-2">
            <h2 className="section-title text-base">ARTEMIS-01 — Study Snapshot</h2>
            <span className="badge badge-blue">Phase II/III</span>
            <span className="badge bg-teal-50 text-teal-700">Hybrid mode</span>
            <span className="badge badge-slate">Early Diagnosis</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Last run: {studyMeta.lastAnalysis}</span>
            <span className="badge badge-slate">{studyMeta.version}</span>
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="grid grid-cols-5 gap-x-8 gap-y-4">
            <div>
              <p className="text-2xs text-slate-400 font-medium uppercase tracking-wide">Objective</p>
              <p className="text-xs font-medium text-slate-800 mt-1 leading-snug">Evaluate AI enrichment for improved LDCT detection yield</p>
            </div>
            <div>
              <p className="text-2xs text-slate-400 font-medium uppercase tracking-wide">Target Condition</p>
              <p className="text-xs font-medium text-slate-800 mt-1">{studyMeta.targetCondition}</p>
            </div>
            <div>
              <p className="text-2xs text-slate-400 font-medium uppercase tracking-wide">Primary Endpoint</p>
              <p className="text-xs font-medium text-slate-800 mt-1">{studyMeta.primaryEndpoint}</p>
            </div>
            <div>
              <p className="text-2xs text-slate-400 font-medium uppercase tracking-wide">Enrichment Strategy</p>
              <p className="text-xs font-semibold text-brand-700 mt-1">{studyMeta.enrichmentStrategy}</p>
            </div>
            <div>
              <p className="text-2xs text-slate-400 font-medium uppercase tracking-wide">Threshold / Horizon</p>
              <p className="text-xs font-semibold text-slate-800 mt-1">≥65th percentile · 36 months</p>
            </div>
          </div>
          {/* Provenance metadata row */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-6 text-2xs text-slate-400">
            <span>Model: <strong className="text-slate-600">ARTEMIS-RS v2.1</strong></span>
            <span>Data cutoff: <strong className="text-slate-600">2026-03-01</strong></span>
            <span>Protocol: <strong className="text-slate-600">v3.1</strong></span>
            <span>Source N: <strong className="text-slate-600">142,800</strong></span>
          </div>
        </div>
      </div>

      {/* ── 2. Cohort Funnel ────────────────────────────────────────────────── */}
      <div className="section-card">
        <div className="section-header">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-slate-500" />
            <h2 className="section-title text-base">Cohort Funnel</h2>
          </div>
          <button onClick={() => setPage('cohort-rules')} className="btn-ghost text-xs">
            Edit Criteria <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="px-5 py-4">
          <FunnelViz data={funnelData} />
          <p className="mt-3 text-xs text-slate-400 italic">
            8 criteria applied. 24.9% of source population reaches pre-enrichment eligible cohort. Risk score enrichment retains 88.3% of eligible patients.
          </p>
        </div>
      </div>

      {/* ── 3. Event-Rate Uplift ────────────────────────────────────────────── */}
      <div className="section-card">
        <div className="section-header">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-slate-500" />
            <h2 className="section-title text-base">Event-Rate Uplift</h2>
          </div>
          <button onClick={() => setPage('threshold')} className="btn-ghost text-xs">
            Tune Threshold <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="px-5 py-4">
          {/* Inline KPIs */}
          <div className="grid grid-cols-5 gap-4 mb-5">
            {[
              { label: 'Source N',    value: '142,800' },
              { label: 'Eligible N',  value: '35,600' },
              { label: 'Enriched N',  value: '31,450', highlight: true },
              { label: 'Event Rate (baseline → enriched)', value: '2.8% → 7.1%', highlight: true },
              { label: 'Uplift', value: '+153.6%', highlight: true },
            ].map((kpi, i) => (
              <div key={i} className={`rounded-lg border px-4 py-3 ${kpi.highlight ? 'border-brand-200 bg-brand-50/30' : 'border-slate-200 bg-white'}`}>
                <div className="text-2xs text-slate-500 font-medium uppercase tracking-wide">{kpi.label}</div>
                <div className={`text-lg font-bold tabular-nums mt-0.5 ${kpi.highlight ? 'text-brand-700' : 'text-slate-800'}`}>{kpi.value}</div>
              </div>
            ))}
          </div>

          {/* Cumulative incidence chart */}
          <div className="flex items-center gap-6 mb-3">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold tabular-nums text-slate-400">2.8%</div>
                <div className="text-2xs text-slate-400">Baseline</div>
              </div>
              <div className="text-slate-300 text-xl">→</div>
              <div className="text-center">
                <div className="text-2xl font-bold tabular-nums text-brand-600">7.1%</div>
                <div className="text-2xs text-brand-500">Enriched</div>
              </div>
              <span className="badge badge-green text-sm font-bold px-3 py-1.5">+153.6%</span>
            </div>
            <div className="text-xs text-slate-400 ml-auto">
              At ≥65th pctile · Median TTE: <strong className="text-slate-600">22.4 mo</strong>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={cumulativeIncidence} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="month" tick={{ fontSize: 10 }} tickLine={false} axisLine={false}
                label={{ value: 'Months', position: 'insideBottomRight', offset: -4, fontSize: 10 }}
              />
              <YAxis
                tickFormatter={v => `${(v * 100).toFixed(1)}%`}
                tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={40}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="baseline" name="Baseline" stroke="#94a3b8" fill="#f1f5f9" strokeWidth={1.5} dot={false} />
              <Area type="monotone" dataKey="enriched" name="Enriched" stroke="#3370e8" fill="#dbeafe" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── 4. Endpoint Feasibility ─────────────────────────────────────────── */}
      <div className="section-card">
        <div className="section-header">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-slate-500" />
            <h2 className="section-title text-base">Endpoint Feasibility</h2>
          </div>
          <button onClick={() => setPage('endpoints')} className="btn-ghost text-xs">
            Endpoint Studio <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Endpoint</th>
                <th>Role</th>
                <th>Baseline ER</th>
                <th>Enriched ER</th>
                <th>Uplift</th>
                <th>Readout</th>
                <th>Completeness</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {endpoints.map(ep => (
                <tr key={ep.id} className={ep.tag === 'primary' ? 'bg-brand-50/30' : ''}>
                  <td className="font-medium text-slate-800 max-w-56">{ep.name}</td>
                  <td>
                    <span className={ep.tag === 'primary' ? 'tag-primary' : ep.tag === 'secondary' ? 'tag-secondary' : 'tag-exploratory'}>
                      {ep.tag}
                    </span>
                  </td>
                  <td className="tabular-nums">{ep.baselineEventRate}%</td>
                  <td className="tabular-nums font-semibold text-brand-700">{ep.enrichedEventRate}%</td>
                  <td className="tabular-nums text-emerald-600 font-semibold">
                    +{((ep.enrichedEventRate / ep.baselineEventRate - 1) * 100).toFixed(0)}%
                  </td>
                  <td className="tabular-nums">{ep.medianTimeToReadout} mo</td>
                  <td className="w-28"><CompletenessMeter value={ep.dataCompleteness} /></td>
                  <td><FeasibilityTag ep={ep} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 5. Cohort Profile Summary ───────────────────────────────────────── */}
      <div className="section-card">
        <div className="section-header">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-500" />
            <h2 className="section-title text-base">Cohort Profile Summary</h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs text-slate-500">Representativeness:</span>
              <span className="badge badge-amber text-sm font-bold">74 / 100</span>
            </div>
            <button onClick={() => setPage('representativeness')} className="btn-ghost text-xs">
              Detail <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500 mb-4">
            Subgroup composition shift after enrichment. Bars compare baseline (gray) vs enriched (blue) cohort proportions. Large drifts may affect trial generalizability.
          </p>
          <div className="grid grid-cols-2 gap-x-8 gap-y-2">
            {subgroupRetention.slice(0, 10).map((r, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs text-slate-500 w-36 truncate flex-shrink-0">{r.group}</span>
                <div className="flex-1 h-3 bg-slate-100 rounded-full relative overflow-hidden">
                  <div className="absolute h-full bg-slate-300 rounded-full" style={{ width: `${r.baselinePct}%` }} />
                  <div className="absolute h-full bg-brand-400 opacity-70 rounded-full" style={{ width: `${r.enrichedPct}%` }} />
                </div>
                <span className={`text-xs tabular-nums font-medium w-12 text-right flex-shrink-0 ${
                  Math.abs(r.drift) > 5 ? 'text-amber-600' : 'text-slate-400'
                }`}>
                  {r.drift > 0 ? '+' : ''}{r.drift}pp
                </span>
              </div>
            ))}
          </div>
          {/* Legend */}
          <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-slate-300" />
              <span className="text-2xs text-slate-500">Baseline cohort</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-brand-400" />
              <span className="text-2xs text-slate-500">Enriched cohort</span>
            </div>
            <div className="text-2xs text-slate-400 ml-auto">
              Age 50–59 retention −6.3pp · COPD enrichment +7.6pp — monitor at higher thresholds.
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
