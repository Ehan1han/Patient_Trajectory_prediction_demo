import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
  ComposedChart
} from 'recharts';
import { ageHistogram, comorbidityData, subgroupRetention } from '../data/mockData';
import { Info } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-md shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-500">{p.name}:</span>
          <span className="font-semibold tabular-nums">{p.value}%</span>
        </div>
      ))}
    </div>
  );
};

function MissingnessChip({ pct }) {
  const color = pct > 20 ? 'text-red-600 bg-red-50 border-red-200' : pct > 10 ? 'text-amber-600 bg-amber-50 border-amber-200' : 'text-emerald-600 bg-emerald-50 border-emerald-200';
  return <span className={`inline-flex items-center px-1.5 py-0.5 rounded border text-2xs font-medium ${color}`}>{pct}% missing</span>;
}

export default function CohortProfile() {
  const [view, setView] = useState('both');

  return (
    <div className="p-4 space-y-4">
      {/* Toggle */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-slate-600">View:</span>
        {['baseline', 'enriched', 'both'].map(v => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${view === v ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            {v === 'both' ? 'Baseline + Enriched' : v === 'baseline' ? 'Baseline eligible' : 'Enriched cohort'}
          </button>
        ))}
        <div className="flex items-center gap-3 ml-4">
          <div className="flex items-center gap-1"><div className="w-3 h-2 rounded bg-slate-300" /><span className="text-2xs text-slate-500">Baseline</span></div>
          <div className="flex items-center gap-1"><div className="w-3 h-2 rounded bg-brand-500" /><span className="text-2xs text-brand-600">Enriched</span></div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {/* Age histogram */}
        <div className="section-card">
          <div className="section-header">
            <h3 className="section-title">Age Distribution</h3>
            <MissingnessChip pct={2} />
          </div>
          <div className="p-3">
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={ageHistogram} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="bin" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 9 }} tickLine={false} axisLine={false} tickFormatter={v => `${v}%`} width={30} />
                <Tooltip content={<CustomTooltip />} />
                {(view === 'baseline' || view === 'both') && <Bar dataKey="baseline" name="Baseline" fill="#94a3b8" radius={[2, 2, 0, 0]} />}
                {(view === 'enriched' || view === 'both') && <Bar dataKey="enriched" name="Enriched" fill="#3370e8" radius={[2, 2, 0, 0]} />}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sex/gender */}
        <div className="section-card">
          <div className="section-header">
            <h3 className="section-title">Sex at Birth</h3>
            <MissingnessChip pct={1} />
          </div>
          <div className="p-3 space-y-3">
            {[
              { label: 'Male', baseline: 58.2, enriched: 61.4 },
              { label: 'Female', baseline: 41.8, enriched: 38.6 },
            ].map(r => (
              <div key={r.label}>
                <div className="flex justify-between text-2xs mb-1">
                  <span className="text-slate-600 font-medium">{r.label}</span>
                  <span className="tabular-nums text-slate-500">
                    {view !== 'enriched' && <span className="text-slate-400">{r.baseline}% </span>}
                    {view === 'both' && '→ '}
                    {view !== 'baseline' && <span className="text-brand-600 font-semibold">{r.enriched}%</span>}
                  </span>
                </div>
                {(view === 'baseline' || view === 'both') && (
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden mb-0.5">
                    <div className="h-full bg-slate-300 rounded-full" style={{ width: `${r.baseline}%` }} />
                  </div>
                )}
                {(view === 'enriched' || view === 'both') && (
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-400 rounded-full" style={{ width: `${r.enriched}%` }} />
                  </div>
                )}
              </div>
            ))}
            <div className="mt-2 pt-2 border-t border-slate-100">
              {[
                { label: 'Non-binary / Other', baseline: 0.8, enriched: 0.7 },
                { label: 'Unknown', baseline: 1.2, enriched: 0.9 },
              ].map(r => (
                <div key={r.label} className="flex justify-between items-center py-0.5">
                  <span className="text-2xs text-slate-500">{r.label}</span>
                  <span className="text-2xs tabular-nums text-slate-400">{r.baseline}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Race/ethnicity */}
        <div className="section-card">
          <div className="section-header">
            <h3 className="section-title">Race / Ethnicity</h3>
            <MissingnessChip pct={11} />
          </div>
          <div className="p-3">
            <div className="space-y-1.5">
              {[
                { label: 'White', baseline: 72.1, enriched: 74.8 },
                { label: 'Black/African American', baseline: 12.4, enriched: 10.1 },
                { label: 'Hispanic/Latino', baseline: 8.3, enriched: 7.2 },
                { label: 'Asian', baseline: 4.8, enriched: 5.6 },
                { label: 'Other/Unknown', baseline: 2.4, enriched: 2.3 },
              ].map(r => (
                <div key={r.label} className="flex items-center gap-2">
                  <span className="text-2xs text-slate-500 w-28 truncate">{r.label}</span>
                  <div className="flex-1 flex gap-0.5 h-3">
                    {(view === 'baseline' || view === 'both') && (
                      <div className="h-full bg-slate-300 rounded-sm" style={{ width: `${r.baseline}%` }} />
                    )}
                  </div>
                  <div className="flex-1 flex gap-0.5 h-3">
                    {(view === 'enriched' || view === 'both') && (
                      <div className="h-full bg-brand-400 rounded-sm" style={{ width: `${r.enriched}%` }} />
                    )}
                  </div>
                  <span className="text-2xs tabular-nums text-slate-400 w-8 text-right">{r.baseline}%</span>
                </div>
              ))}
            </div>
            <div className="mt-2 alert-warning">
              <Info className="w-3 h-3 flex-shrink-0 mt-0.5" />
              <span>11% race/ethnicity missingness. Black/AA representation declines 2.3 pp at this threshold.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Comorbidity heatmap */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Comorbidity Prevalence</h3>
          <span className="text-xs text-slate-400">Baseline vs enriched comparison</span>
        </div>
        <div className="p-3">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={comorbidityData} margin={{ top: 4, right: 12, bottom: 20, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} angle={-30} textAnchor="end" />
              <YAxis tick={{ fontSize: 9 }} tickLine={false} axisLine={false} tickFormatter={v => `${v}%`} width={30} />
              <Tooltip content={<CustomTooltip />} />
              {(view === 'baseline' || view === 'both') && <Bar dataKey="baseline" name="Baseline" fill="#94a3b8" radius={[2, 2, 0, 0]} />}
              {(view === 'enriched' || view === 'both') && <Bar dataKey="enriched" name="Enriched" fill="#3370e8" radius={[2, 2, 0, 0]} />}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top diagnoses table */}
      <div className="grid grid-cols-2 gap-3">
        <div className="section-card">
          <div className="section-header">
            <h3 className="section-title">Top Diagnoses (Enriched Cohort)</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr><th>Diagnosis</th><th>ICD-10</th><th>Prevalence</th><th>vs Baseline</th></tr>
              </thead>
              <tbody>
                {[
                  { dx: 'COPD', code: 'J44.x', prev: '41.8%', delta: '+7.6pp' },
                  { dx: 'Hypertension (essential)', code: 'I10', prev: '60.3%', delta: '+2.2pp' },
                  { dx: 'Tobacco use disorder', code: 'F17.x', prev: '52.1%', delta: '+3.8pp' },
                  { dx: 'Diabetes mellitus T2', code: 'E11.x', prev: '23.4%', delta: '+1.3pp' },
                  { dx: 'Obesity (BMI ≥35)', code: 'E66.x', prev: '25.8%', delta: '-1.6pp' },
                  { dx: 'Coronary artery disease', code: 'I25.x', prev: '16.2%', delta: '+1.4pp' },
                ].map((r, i) => (
                  <tr key={i}>
                    <td className="font-medium text-slate-800">{r.dx}</td>
                    <td className="font-mono text-slate-400 text-2xs">{r.code}</td>
                    <td className="tabular-nums font-semibold">{r.prev}</td>
                    <td className={`tabular-nums text-2xs ${r.delta.startsWith('+') ? 'text-amber-600' : 'text-slate-400'}`}>{r.delta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="section-card">
          <div className="section-header">
            <h3 className="section-title">Data Completeness by Domain</h3>
          </div>
          <div className="p-3 space-y-2">
            {[
              { domain: 'Demographics (age, sex)', complete: 99, missing: 1 },
              { domain: 'Diagnosis / problem list', complete: 96, missing: 4 },
              { domain: 'Medications', complete: 88, missing: 12 },
              { domain: 'Lab values', complete: 84, missing: 16 },
              { domain: 'Smoking / tobacco history', complete: 77, missing: 23 },
              { domain: 'Race / ethnicity', complete: 89, missing: 11 },
              { domain: 'BMI', complete: 93, missing: 7 },
              { domain: 'Note-derived (NLP)', complete: 71, missing: 29 },
            ].map((r, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-2xs text-slate-500 w-44 truncate">{r.domain}</span>
                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${r.complete >= 90 ? 'bg-emerald-400' : r.complete >= 75 ? 'bg-amber-400' : 'bg-red-400'}`}
                    style={{ width: `${r.complete}%` }}
                  />
                </div>
                <span className={`text-2xs tabular-nums w-10 text-right ${r.complete < 80 ? 'text-amber-600 font-semibold' : 'text-slate-400'}`}>{r.complete}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
