import React from 'react';
import {
  AlertTriangle, Info, CheckCircle2, Shield, Clock,
  ChevronRight, FileText, Database, Cpu, Settings
} from 'lucide-react';
import { mockPatient } from '../../data/patientData';

const MODEL_ASSUMPTIONS = [
  {
    category: 'Data assumptions',
    items: [
      { label: 'Observation window', value: 'Jan 2015 – Mar 2026', status: 'ok', detail: 'All EHR data in observation window is treated as complete. Missing encounters beyond known visit gaps are assumed absent.' },
      { label: 'Data source', value: 'Single-institution EHR', status: 'warn', detail: 'Patient may have received care at external institutions not captured in this dataset. Outside records are not incorporated.' },
      { label: 'NLP phenotypes', value: '72% coverage', status: 'warn', detail: 'NLP-extracted phenotypes cover 72% of clinical notes. Phenotyping algorithms have recall ~85%, precision ~92% on validation.' },
      { label: 'Lab completeness', value: '87%', status: 'ok', detail: 'Lab results are 87% complete across the observation window. Missingness is assumed non-informative.' },
    ],
  },
  {
    category: 'Model assumptions',
    items: [
      { label: 'Model architecture', value: 'ARTEMIS-RS v2.1 (transformer)', status: 'ok', detail: 'Autoregressive token-based trajectory model. Trained on 142,800 patient trajectories from consortium cohort.' },
      { label: 'Rollout generation', value: '1,500 rollouts, nucleus sampling (p=0.92)', status: 'ok', detail: 'Future trajectories sampled with nucleus sampling. Results may vary across reruns. Seed is fixed for reproducibility within session.' },
      { label: 'Calibration', value: 'Calibrated on held-out cohort (N=18,200)', status: 'ok', detail: 'Probabilities calibrated using isotonic regression on held-out validation set. Brier score: 0.089 for NSCLC target.' },
      { label: 'Temporal resolution', value: 'Monthly bins', status: 'ok', detail: 'Events are binned to monthly resolution. Sub-monthly timing is not modeled.' },
    ],
  },
  {
    category: 'Counterfactual assumptions',
    items: [
      { label: 'Intervention fidelity', value: 'Mutations treated as hard edits', status: 'warn', detail: 'Counterfactual mutations are applied as hard token edits. The model does not verify clinical plausibility. Unrealistic mutations may produce unstable outputs.' },
      { label: 'Downstream coherence', value: 'Not guaranteed', status: 'caution', detail: 'The model generates futures conditioned on mutated history. It does NOT guarantee clinical coherence of simulated sequences after mutation.' },
      { label: 'Causal interpretation', value: 'Not supported', status: 'caution', detail: 'Counterfactual results do NOT imply causation. Changes in outcome probability reflect model predictions, not causal effects of interventions.' },
    ],
  },
];

const AUDIT_LOG = [
  { timestamp: '2026-03-28 14:32', action: 'Counterfactual simulation run', user: 'Dr. J. Chen', detail: '3 mutations applied. NSCLC probability changed from 12.3% to 7.8%.' },
  { timestamp: '2026-03-28 14:20', action: 'Patient opened from cohort', user: 'Dr. J. Chen', detail: 'Source: ARTEMIS-01 enriched cohort, 65th pctile threshold.' },
  { timestamp: '2026-03-20 09:15', action: 'Trajectory audit viewed', user: 'Dr. S. Patel', detail: 'Reviewed NSCLC target condition. Inspected 4 rollouts.' },
  { timestamp: '2026-03-15 16:48', action: 'Patient auto-flagged', user: 'System', detail: 'Risk score: 83rd percentile. Auto-added to ARTEMIS-01 enriched cohort.' },
  { timestamp: '2026-03-01 00:00', action: 'Forecast generated', user: 'System', detail: 'ARTEMIS-RS v2.1. 1,500 rollouts. Anchor: 2026-03-01. Horizon: 36 months.' },
];

function StatusIcon({ status }) {
  if (status === 'ok') return <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />;
  if (status === 'warn') return <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />;
  if (status === 'caution') return <AlertTriangle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />;
  return <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />;
}

export default function AssumptionsAudit() {
  return (
    <div className="p-4 space-y-4">
      {/* Top context */}
      <div className="alert-info">
        <Shield className="w-3.5 h-3.5 flex-shrink-0" />
        <span>
          This page documents the assumptions, limitations, and audit trail for the model outputs shown in this workspace.
          All predictions and simulations are subject to the assumptions listed below.
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Left: Assumptions */}
        <div className="col-span-2 space-y-3">
          <h2 className="text-sm font-semibold text-slate-800">Model & Data Assumptions</h2>

          {MODEL_ASSUMPTIONS.map(section => (
            <div key={section.category} className="section-card">
              <div className="section-header">
                <h3 className="section-title flex items-center gap-1.5">
                  {section.category === 'Data assumptions' && <Database className="w-3.5 h-3.5 text-slate-400" />}
                  {section.category === 'Model assumptions' && <Cpu className="w-3.5 h-3.5 text-slate-400" />}
                  {section.category === 'Counterfactual assumptions' && <Settings className="w-3.5 h-3.5 text-slate-400" />}
                  {section.category}
                </h3>
              </div>
              <div className="divide-y divide-slate-100">
                {section.items.map(item => (
                  <div key={item.label} className="px-4 py-2.5 flex items-start gap-3">
                    <StatusIcon status={item.status} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-semibold text-slate-700">{item.label}</span>
                        <span className="text-xs font-medium tabular-nums text-slate-500">{item.value}</span>
                      </div>
                      <p className="text-2xs text-slate-500 leading-relaxed">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Disclaimers */}
          <div className="section-card border-amber-200">
            <div className="section-header bg-amber-50 border-amber-100">
              <h3 className="section-title flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />Disclaimers
              </h3>
            </div>
            <div className="px-4 py-3 space-y-2">
              {[
                'All model outputs are predictions, not diagnoses. Clinical decision-making should not rely solely on these outputs.',
                'Counterfactual results do not imply causal relationships. They reflect model conditioning, not intervention effects.',
                'Probabilities are calibrated on historical data and may not generalize to new populations or care settings.',
                'Rollout-level detail is provided for transparency. Individual rollouts may not be clinically coherent.',
              ].map((text, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-amber-500 text-xs mt-0.5">•</span>
                  <p className="text-xs text-amber-800">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Audit log */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-800">Audit Trail</h2>

          <div className="section-card">
            <div className="section-header">
              <h3 className="section-title flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-400" />Activity Log
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {AUDIT_LOG.map((entry, i) => (
                <div key={i} className="px-4 py-2.5">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-semibold text-slate-700">{entry.action}</span>
                  </div>
                  <p className="text-2xs text-slate-500">{entry.detail}</p>
                  <div className="flex items-center gap-2 mt-1 text-2xs text-slate-400">
                    <Clock className="w-3 h-3" />
                    <span>{entry.timestamp}</span>
                    <span>·</span>
                    <span>{entry.user}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Model version card */}
          <div className="section-card">
            <div className="section-header">
              <h3 className="section-title">Model Info</h3>
            </div>
            <div className="px-4 py-3 space-y-1.5">
              {[
                ['Model', mockPatient.modelVersion],
                ['Architecture', 'Autoregressive transformer'],
                ['Training N', '142,800 patient trajectories'],
                ['Validation N', '18,200 patients'],
                ['Brier score', '0.089 (NSCLC target)'],
                ['Calibration', 'Isotonic regression'],
                ['Rollout sampling', 'Nucleus p=0.92'],
                ['Anchor date', mockPatient.anchorDate],
                ['Data recency', mockPatient.dataRecency],
              ].map(([l, v]) => (
                <div key={l} className="flex justify-between">
                  <span className="text-2xs text-slate-400">{l}</span>
                  <span className="text-2xs font-semibold text-slate-700">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
