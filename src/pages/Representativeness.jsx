import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { subgroupRetention } from '../data/mockData';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';

function TrafficLight({ score }) {
  if (score >= 80) return <span className="badge badge-green flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Good</span>;
  if (score >= 60) return <span className="badge badge-amber flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Monitor</span>;
  return <span className="badge badge-red flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Concern</span>;
}

function DriftBar({ baseline, enriched, label }) {
  const max = Math.max(baseline, enriched, 80);
  const driftAbs = Math.abs(enriched - baseline);
  const concern = driftAbs >= 5;
  return (
    <div className="flex items-center gap-2">
      <span className="text-2xs text-slate-500 w-32 truncate">{label}</span>
      <div className="flex-1 flex gap-0.5 h-5 items-center">
        {/* Baseline bar */}
        <div className="flex-1 flex justify-end">
          <div className="h-3.5 bg-slate-200 rounded-l-sm" style={{ width: `${(baseline / max) * 100}%` }}>
            <div className="h-full flex items-center justify-end pr-1">
              <span className="text-2xs tabular-nums text-slate-500">{baseline}%</span>
            </div>
          </div>
        </div>
        <div className="w-px h-5 bg-slate-400 flex-shrink-0" />
        {/* Enriched bar */}
        <div className="flex-1 flex justify-start">
          <div
            className={`h-3.5 rounded-r-sm ${concern ? 'bg-amber-400' : 'bg-brand-400'}`}
            style={{ width: `${(enriched / max) * 100}%` }}
          >
            <div className="h-full flex items-center pl-1">
              <span className="text-2xs tabular-nums text-white font-medium">{enriched}%</span>
            </div>
          </div>
        </div>
      </div>
      <span className={`text-2xs tabular-nums w-14 text-right font-medium ${concern ? 'text-amber-600' : 'text-slate-400'}`}>
        {enriched - baseline > 0 ? '+' : ''}{(enriched - baseline).toFixed(1)}pp
      </span>
    </div>
  );
}

export default function Representativeness() {
  const scoreCards = [
    { label: 'Overall Rep. Score', score: 74, note: 'Composite across demographics, geography, comorbidities' },
    { label: 'Demographic Balance', score: 78, note: 'Mild age skew; race/ethnicity drift within acceptable range' },
    { label: 'Comorbidity Spectrum', score: 66, note: 'COPD enrichment +7.6pp — narrowing of spectrum' },
    { label: 'Geographic Coverage', score: 81, note: 'Broad multi-regional representation maintained' },
    { label: 'Payer Diversity', score: 79, note: 'Medicare/Medicaid retention acceptable' },
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Score cards */}
      <div className="grid grid-cols-5 gap-3">
        {scoreCards.map((s, i) => (
          <div key={i} className={`kpi-card ${s.score < 70 ? 'border-amber-200' : ''}`}>
            <div className="kpi-label">{s.label}</div>
            <div className={`kpi-value ${s.score < 70 ? 'text-amber-600' : s.score >= 80 ? 'text-emerald-600' : 'text-slate-700'}`}>{s.score}/100</div>
            <div className="mt-1"><TrafficLight score={s.score} /></div>
            <p className="text-2xs text-slate-400 mt-1 leading-relaxed">{s.note}</p>
          </div>
        ))}
      </div>

      {/* Interpretive panel */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Generalizability Assessment</h3>
          <span className="badge badge-amber">Score: 74/100</span>
        </div>
        <div className="px-4 py-3 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-700 leading-relaxed">
              The enriched cohort at the 65th percentile threshold remains broadly representative of the intended study population.
              The overall representativeness score is <strong>74/100</strong>, above the regulatory guidance threshold of ≥65.
            </p>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              The primary concern is COPD enrichment (+7.6 pp above baseline prevalence), which is expected given the biological
              correlation between COPD and lung cancer risk. This should be documented as an anticipated enrichment effect and addressed
              in the statistical analysis plan with a sensitivity analysis stratified by COPD status.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="alert-warning">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>Age 50–59 retention declined 6.3 pp. Consider subgroup power analysis for younger patients.</span>
            </div>
            <div className="alert-warning">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>Black/African American representation dropped 2.3 pp. Monitor at interim; may require targeted site recruitment.</span>
            </div>
            <div className="alert-info">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>Geographic distribution remains stable. Multi-regional representation maintained across all 4 census regions.</span>
            </div>
            <div className="alert-success">
              <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>Sex balance, payer mix, and most comorbidities within acceptable drift (&lt;3 pp from baseline).</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subgroup drift chart */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Subgroup Proportion: Baseline vs Enriched (Mirror Plot)</h3>
          <div className="flex items-center gap-3 text-2xs">
            <span className="flex items-center gap-1"><div className="w-3 h-2 bg-slate-300 rounded" /> Baseline</span>
            <span className="flex items-center gap-1"><div className="w-3 h-2 bg-brand-400 rounded" /> Enriched</span>
            <span className="flex items-center gap-1"><div className="w-3 h-2 bg-amber-400 rounded" /> Drift ≥5pp</span>
          </div>
        </div>
        <div className="p-4 space-y-1.5">
          {subgroupRetention.map((r, i) => (
            <DriftBar key={i} label={r.group} baseline={r.baselinePct} enriched={r.enrichedPct} />
          ))}
        </div>
      </div>

      {/* Retention heatmap */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Subgroup Retention Rate</h3>
          <span className="text-xs text-slate-400">% of baseline subgroup retained in enriched cohort</span>
        </div>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr><th>Subgroup</th><th>Baseline N (est.)</th><th>Enriched N (est.)</th><th>Retention Rate</th><th>Proportion Drift</th><th>Status</th></tr>
            </thead>
            <tbody>
              {subgroupRetention.slice(0, 10).map((r, i) => {
                const baseN = Math.round(35600 * r.baselinePct / 100);
                const enrichedN = Math.round(31450 * r.enrichedPct / 100);
                const retention = ((enrichedN / baseN) * 100).toFixed(1);
                const concern = Math.abs(r.drift) >= 5;
                return (
                  <tr key={i} className={concern ? 'bg-amber-50/40' : ''}>
                    <td className="font-medium">{r.group}</td>
                    <td className="tabular-nums">{baseN.toLocaleString()}</td>
                    <td className="tabular-nums">{enrichedN.toLocaleString()}</td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full">
                          <div className={`h-full rounded-full ${+retention >= 85 ? 'bg-emerald-400' : +retention >= 75 ? 'bg-amber-400' : 'bg-red-400'}`}
                            style={{ width: `${Math.min(+retention, 100)}%` }} />
                        </div>
                        <span className="text-2xs tabular-nums font-semibold">{retention}%</span>
                      </div>
                    </td>
                    <td className={`tabular-nums text-xs font-semibold ${concern ? 'text-amber-600' : 'text-slate-400'}`}>
                      {r.drift > 0 ? '+' : ''}{r.drift}pp
                    </td>
                    <td>{concern ? <span className="badge badge-amber flex items-center gap-0.5 w-fit"><AlertTriangle className="w-2.5 h-2.5" /> Monitor</span> : <span className="badge badge-green flex items-center gap-0.5 w-fit"><CheckCircle2 className="w-2.5 h-2.5" /> OK</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
