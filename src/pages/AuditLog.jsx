import React from 'react';
import { CheckCircle2, Info, AlertTriangle, Clock } from 'lucide-react';

const auditEntries = [
  { ts: '2026-03-28 14:22', user: 'J. Chen', action: 'Run analysis', detail: 'Full cohort re-analysis at threshold=65th pctile', type: 'analysis' },
  { ts: '2026-03-28 11:04', user: 'J. Chen', action: 'Updated inclusion criterion', detail: 'Pack-year minimum changed: 15→20 pack-years', type: 'criteria' },
  { ts: '2026-03-27 16:38', user: 'M. Okafor', action: 'Threshold adjustment', detail: 'Threshold changed from 60th→65th percentile (risk score)', type: 'threshold' },
  { ts: '2026-03-27 09:12', user: 'S. Patel', action: 'Added exclusion criterion', detail: 'Added: CT chest within prior 6 months', type: 'criteria' },
  { ts: '2026-03-26 14:55', user: 'J. Chen', action: 'Model version updated', detail: 'ARTEMIS-RS v2.0→v2.1 (retraining on expanded dataset N=220k)', type: 'model' },
  { ts: '2026-03-25 10:30', user: 'M. Okafor', action: 'Saved comparison scenario', detail: 'Saved Scenario "75th percentile — sensitivity"', type: 'scenario' },
  { ts: '2026-03-24 16:02', user: 'System', action: 'Data refresh', detail: 'Source data updated to 2026-03-01 cutoff (N=142,800 → 143,100)', type: 'data' },
  { ts: '2026-03-22 09:45', user: 'S. Patel', action: 'Protocol version update', detail: 'Protocol v3.0→v3.1 — endpoint definition updated per CTEP', type: 'protocol' },
];

const typeMap = {
  analysis: { color: 'text-brand-600 bg-brand-50 border-brand-200', icon: CheckCircle2 },
  criteria: { color: 'text-slate-600 bg-slate-50 border-slate-200', icon: Info },
  threshold: { color: 'text-purple-600 bg-purple-50 border-purple-200', icon: AlertTriangle },
  model: { color: 'text-amber-600 bg-amber-50 border-amber-200', icon: AlertTriangle },
  scenario: { color: 'text-teal-600 bg-teal-50 border-teal-200', icon: CheckCircle2 },
  data: { color: 'text-emerald-600 bg-emerald-50 border-emerald-200', icon: CheckCircle2 },
  protocol: { color: 'text-orange-600 bg-orange-50 border-orange-200', icon: Info },
};

export default function AuditLog() {
  return (
    <div className="p-4 space-y-4">
      {/* System versions */}
      <div className="section-card">
        <div className="section-header">
          <h2 className="section-title">System Versions & Provenance</h2>
        </div>
        <div className="px-4 py-3 grid grid-cols-4 gap-4">
          {[
            { label: 'Risk Model', value: 'ARTEMIS-RS v2.1', sub: 'Retrained 2026-03-26', ok: true },
            { label: 'Cohort Definition', value: 'v3.1.2', sub: 'Updated 2026-03-22', ok: true },
            { label: 'Data Cutoff', value: '2026-03-01', sub: 'N=142,800 source', ok: true },
            { label: 'Endpoint Definition', value: 'CTEP v2024.1', sub: 'Per protocol v3.1', ok: true },
            { label: 'Last Computation', value: '2026-03-28', sub: '14:22 UTC', ok: true },
            { label: 'Protocol Version', value: 'v3.1', sub: 'ARTEMIS-01', ok: true },
            { label: 'External Validation', value: 'In progress', sub: 'Target: Q3 2026', ok: false },
            { label: 'IRB Status', value: 'Approved', sub: 'IRB-2025-0441', ok: true },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-2">
              {item.ok
                ? <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                : <Clock className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
              }
              <div>
                <p className="text-2xs text-slate-400 font-medium">{item.label}</p>
                <p className="text-xs font-semibold text-slate-800">{item.value}</p>
                <p className="text-2xs text-slate-400">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Key assumptions */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Key Assumptions & Caveats</h3>
        </div>
        <div className="px-4 py-3 space-y-2">
          {[
            { type: 'warning', text: 'Event rates derived from retrospective RWD analysis. Prospective validation not yet complete. Rates may differ by ±15–20%.' },
            { type: 'warning', text: 'Pack-year history computability is 81%. 19% imputed via structured NLP. Sensitivity analysis on imputed vs. confirmed subgroups recommended.' },
            { type: 'info', text: 'Risk model trained on 6 academic health systems. External validation ongoing (target Q3 2026). Generalizability to community settings uncertain.' },
            { type: 'info', text: 'Accrual projections assume 32 sites at historical enrollment rates. Site activation lag (typically 2–4 months) not modeled.' },
            { type: 'info', text: 'Race/ethnicity data has 11% missingness. Missing values not imputed; denominator is patients with known race/ethnicity.' },
            { type: 'warning', text: 'COPD enrichment effect (+7.6pp) is biologically expected but should be documented in the SAP and addressed in a pre-specified sensitivity analysis.' },
          ].map((a, i) => (
            <div key={i} className={a.type === 'warning' ? 'alert-warning' : 'alert-info'}>
              {a.type === 'warning'
                ? <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                : <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              }
              <span>{a.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Audit log table */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Change Log</h3>
          <span className="text-xs text-slate-400">Last 30 days</span>
        </div>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr><th>Timestamp</th><th>User</th><th>Action</th><th>Detail</th><th>Type</th></tr>
            </thead>
            <tbody>
              {auditEntries.map((e, i) => {
                const { color, icon: Icon } = typeMap[e.type] || typeMap.info;
                return (
                  <tr key={i}>
                    <td className="tabular-nums text-slate-400 font-mono text-2xs whitespace-nowrap">{e.ts}</td>
                    <td className="font-medium text-slate-700">{e.user}</td>
                    <td className="font-semibold text-slate-800">{e.action}</td>
                    <td className="text-slate-500 text-2xs max-w-xs">{e.detail}</td>
                    <td>
                      <span className={`badge border ${color} flex items-center gap-1 w-fit`}>
                        <Icon className="w-2.5 h-2.5" />
                        {e.type}
                      </span>
                    </td>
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
