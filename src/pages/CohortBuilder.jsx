import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line, ReferenceLine, ReferenceArea } from 'recharts';
import {
  Plus, X, GripVertical, ChevronDown, ChevronRight, AlertTriangle, CheckCircle2,
  Info, Sparkles, RefreshCw, ArrowRight, Layers, Filter
} from 'lucide-react';
import { eligibilityRules, funnelData, screenFailDrivers, riskDistribution, thresholdCurve, hybridLayers } from '../data/mockData';

const DOMAIN_COLORS = {
  'Demographics': 'badge-blue',
  'Diagnosis History': 'badge-slate',
  'Medications / History': 'bg-purple-50 text-purple-700',
  'Utilization History': 'bg-teal-50 text-teal-700',
  'Comorbidities': 'bg-orange-50 text-orange-700',
  'Temporal Constraints': 'bg-pink-50 text-pink-700',
};

const RULE_LIBRARY = [
  { domain: 'Demographics', items: ['Age range', 'Sex/gender', 'BMI range'] },
  { domain: 'Diagnoses', items: ['ICD-10 inclusion', 'ICD-10 exclusion', 'Comorbidity cluster'] },
  { domain: 'Labs / Biomarkers', items: ['Lab value threshold', 'Lab trend', 'Biomarker presence'] },
  { domain: 'Medications', items: ['Active medication', 'Prior medication', 'Medication exclusion'] },
  { domain: 'Procedures', items: ['Procedure code', 'Imaging study', 'Surgical history'] },
  { domain: 'Temporal Constraints', items: ['Lookback window', 'Encounter frequency', 'Index event'] },
  { domain: 'Note-derived', items: ['Smoking history (NLP)', 'Functional status (NLP)'] },
];

// ─── RULES TAB ───────────────────────────────────────────────────────────────

function ConfidencePip({ level }) {
  const map = { High: 'bg-emerald-400', Moderate: 'bg-amber-400', Low: 'bg-red-400' };
  return (
    <div className="flex items-center gap-1">
      <div className={`w-2 h-2 rounded-full ${map[level] || 'bg-slate-300'}`} />
      <span className="text-2xs text-slate-500">{level}</span>
    </div>
  );
}

function ComputabilityBar({ value }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${value >= 0.9 ? 'bg-emerald-400' : value >= 0.75 ? 'bg-amber-400' : 'bg-red-400'}`}
          style={{ width: `${value * 100}%` }} />
      </div>
      <span className="text-2xs tabular-nums text-slate-500">{(value * 100).toFixed(0)}%</span>
    </div>
  );
}

function RuleCard({ rule, type }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className={`border rounded-md ${type === 'inclusion' ? 'border-emerald-200 bg-emerald-50/30' : 'border-red-200 bg-red-50/20'}`}>
      <div className="px-3 py-2 flex items-start gap-2">
        <GripVertical className="w-3.5 h-3.5 text-slate-300 mt-0.5 flex-shrink-0 cursor-grab" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-xs font-semibold text-slate-800">{rule.title}</span>
            <span className={`badge ${DOMAIN_COLORS[rule.domain] || 'badge-slate'}`}>{rule.domain}</span>
            <span className="text-2xs text-slate-400 tabular-nums">−{rule.attritionN?.toLocaleString()} pts</span>
          </div>
          <p className="text-2xs text-slate-500">{rule.description}</p>
          {expanded && (
            <div className="mt-2 pt-2 border-t border-slate-100 space-y-1.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-2xs text-slate-400 mb-0.5">Confidence</p>
                  <ConfidencePip level={rule.confidence} />
                </div>
                <div>
                  <p className="text-2xs text-slate-400 mb-0.5">Computability</p>
                  <ComputabilityBar value={rule.computability} />
                </div>
              </div>
              <div className="flex gap-3 text-2xs text-slate-500">
                <span><span className="text-slate-400">Source:</span> {rule.source}</span>
                <span><span className="text-slate-400">Window:</span> {rule.window}</span>
              </div>
              {rule.params.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {rule.params.map((p, i) => (
                    <div key={i} className="flex items-center gap-1 bg-white border border-slate-200 rounded px-2 py-0.5">
                      <span className="text-2xs text-slate-500">{p.label}:</span>
                      <span className="text-2xs font-semibold text-slate-700">{p.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button onClick={() => setExpanded(!expanded)} className="btn-ghost p-1">
            {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>
          <button className="btn-ghost p-1 hover:text-red-500"><X className="w-3 h-3" /></button>
        </div>
      </div>
    </div>
  );
}

function RulesTab() {
  const [libExpanded, setLibExpanded] = useState({ Demographics: true, Diagnoses: true });
  return (
    <div className="flex h-full overflow-hidden">
      {/* Library */}
      <div className="w-44 bg-white border-r border-slate-200 overflow-y-auto flex-shrink-0 py-2">
        <div className="px-3 mb-1"><p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Rule Library</p></div>
        {RULE_LIBRARY.map(cat => (
          <div key={cat.domain}>
            <button onClick={() => setLibExpanded(e => ({ ...e, [cat.domain]: !e[cat.domain] }))}
              className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-slate-50">
              <span className="text-xs font-medium text-slate-700">{cat.domain}</span>
              {libExpanded[cat.domain] ? <ChevronDown className="w-3 h-3 text-slate-400" /> : <ChevronRight className="w-3 h-3 text-slate-400" />}
            </button>
            {libExpanded[cat.domain] && (
              <div className="pl-4 pb-1">
                {cat.items.map(item => (
                  <button key={item} className="w-full text-left text-2xs text-slate-500 hover:text-brand-600 hover:bg-brand-50 px-2 py-1 rounded flex items-center gap-1">
                    <Plus className="w-2.5 h-2.5 flex-shrink-0" />{item}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Canvas */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="section-card">
          <div className="section-header">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <h3 className="section-title">Inclusion Criteria</h3>
              <span className="badge badge-green">{eligibilityRules.inclusion.length} rules</span>
            </div>
            <button className="btn-ghost text-xs"><Plus className="w-3 h-3" />Add</button>
          </div>
          <div className="p-3">
            <div className="border border-dashed border-slate-200 rounded-md p-2 space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xs font-bold text-slate-400 uppercase">AND</span>
                <div className="flex-1 h-px bg-slate-100" />
              </div>
              {eligibilityRules.inclusion.map(rule => <RuleCard key={rule.id} rule={rule} type="inclusion" />)}
            </div>
          </div>
        </div>
        <div className="section-card">
          <div className="section-header">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-400" />
              <h3 className="section-title">Exclusion Criteria</h3>
              <span className="badge badge-red">{eligibilityRules.exclusion.length} rules</span>
            </div>
            <button className="btn-ghost text-xs"><Plus className="w-3 h-3" />Add</button>
          </div>
          <div className="p-3">
            <div className="border border-dashed border-slate-200 rounded-md p-2 space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xs font-bold text-slate-400 uppercase">NOT</span>
                <div className="flex-1 h-px bg-slate-100" />
              </div>
              {eligibilityRules.exclusion.map(rule => <RuleCard key={rule.id} rule={rule} type="exclusion" />)}
            </div>
          </div>
        </div>
      </div>

      {/* Live impact */}
      <div className="w-52 bg-white border-l border-slate-200 overflow-y-auto flex-shrink-0 p-3 space-y-3">
        <p className="text-xs font-semibold text-slate-700">Live Impact</p>
        <div className="space-y-2">
          {[{ l: 'Source N', v: '142,800', cls: '' }, { l: 'Eligible N', v: '35,600', cls: 'border-emerald-200 bg-emerald-50/30' }, { l: 'Screen-fail rate', v: '75.1%', cls: 'border-amber-200' }].map(k => (
            <div key={k.l} className={`kpi-card ${k.cls}`}>
              <div className="kpi-label">{k.l}</div>
              <div className="kpi-value text-base">{k.v}</div>
            </div>
          ))}
        </div>
        <div className="section-card">
          <div className="px-2 py-2 border-b border-slate-100"><p className="text-xs font-semibold text-slate-700">Attrition by Rule</p></div>
          <div className="p-2">
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={screenFailDrivers.slice(0, 5)} layout="vertical" margin={{ top: 0, right: 4, bottom: 0, left: 0 }}>
                <XAxis type="number" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="criterion" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} width={76} />
                <Tooltip formatter={v => [v.toLocaleString(), 'Excluded']} />
                <Bar dataKey="n" fill="#3370e8" radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="section-card">
          <div className="px-2 py-2 border-b border-slate-100"><p className="text-xs font-semibold text-slate-700">Missingness Risk</p></div>
          <div className="p-2 space-y-1.5">
            {[{ f: 'Pack-year history', m: 19 }, { f: 'Smoking status', m: 23 }, { f: 'Race/ethnicity', m: 11 }].map(r => (
              <div key={r.f}>
                <div className="flex justify-between text-2xs mb-0.5">
                  <span className="text-slate-500">{r.f}</span>
                  <span className={`tabular-nums font-medium ${r.m > 15 ? 'text-amber-600' : 'text-slate-500'}`}>{r.m}%</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${r.m > 15 ? 'bg-amber-400' : 'bg-slate-300'}`} style={{ width: `${r.m * 3}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── FUTURE RISK TAB ─────────────────────────────────────────────────────────

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-md shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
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

function FutureRiskTab() {
  const [threshold, setThreshold] = useState(65);
  const current = thresholdCurve.find(d => d.pct === threshold) || thresholdCurve[15];

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left controls */}
      <div className="w-56 bg-white border-r border-slate-200 overflow-y-auto flex-shrink-0 p-3 space-y-4">
        <div>
          <p className="text-xs font-semibold text-slate-700 mb-2">Enrichment Controls</p>
        </div>
        <div>
          <label className="text-2xs font-semibold text-slate-500 uppercase tracking-wide mb-1 block">Target Condition</label>
          <select className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-400 bg-white text-slate-700">
            <option>Primary lung malignancy (NSCLC)</option>
            <option>Stage I/II NSCLC</option>
          </select>
        </div>
        <div>
          <label className="text-2xs font-semibold text-slate-500 uppercase tracking-wide mb-1 block">Prediction Horizon</label>
          <div className="flex gap-1.5">
            {['12 mo', '24 mo', '36 mo', '60 mo'].map(h => (
              <button key={h} className={`flex-1 px-1.5 py-1 rounded text-2xs font-medium border transition-colors ${h === '36 mo' ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>{h}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-2xs font-semibold text-slate-500 uppercase tracking-wide mb-1 block">Threshold Method</label>
          <select className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-400">
            <option>Top X percentile</option>
            <option>Absolute score threshold</option>
            <option>Target enriched N</option>
            <option>Target event-rate uplift</option>
          </select>
        </div>
        <div>
          <label className="text-2xs font-semibold text-slate-500 uppercase tracking-wide mb-1 block">
            Threshold: {threshold}th pctile
          </label>
          <input type="range" min={50} max={99} value={threshold} onChange={e => setThreshold(+e.target.value)}
            className="w-full" style={{ accentColor: '#3370e8' }} />
        </div>
      </div>

      {/* Center charts */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Risk distribution */}
        <div className="section-card">
          <div className="section-header">
            <h3 className="section-title">Risk Score Distribution</h3>
            <span className="text-xs text-slate-400">Predicted 36-month incidence probability · N=35,600</span>
          </div>
          <div className="p-3">
            <ResponsiveContainer width="100%" height={130}>
              <BarChart data={riskDistribution} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="pctile" tick={{ fontSize: 8 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 9 }} tickLine={false} axisLine={false} width={32}
                  tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Patients">
                  {riskDistribution.map((d, i) => (
                    <rect key={i} fill={d.selected ? '#3370e8' : '#e2e8f0'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <p className="text-2xs text-slate-400 mt-2 italic">Patients at ≥{threshold}th percentile highlighted in blue. N={current.n.toLocaleString()} selected.</p>
          </div>
        </div>

        {/* Linked charts */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { title: 'Cohort Size vs Threshold', dataKey: 'n', color: '#3370e8', fmt: v => `${(v/1000).toFixed(0)}k` },
            { title: 'Event Rate vs Threshold', dataKey: 'eventRate', color: '#10b981', fmt: v => `${(v*100).toFixed(1)}%` },
            { title: 'Accrual/mo vs Threshold', dataKey: 'accrual', color: '#f59e0b', fmt: v => v },
            { title: 'Representativeness vs Threshold', dataKey: 'repScore', color: '#8b5cf6', fmt: v => v },
          ].map(chart => (
            <div key={chart.title} className="section-card">
              <div className="section-header"><h3 className="section-title">{chart.title}</h3></div>
              <div className="p-2">
                <ResponsiveContainer width="100%" height={110}>
                  <LineChart data={thresholdCurve} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="pct" tick={{ fontSize: 8 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 9 }} tickLine={false} axisLine={false} width={32} tickFormatter={chart.fmt} />
                    <Tooltip content={<CustomTooltip />} />
                    <ReferenceLine x={threshold} stroke={chart.color} strokeWidth={2} strokeDasharray="4 4" />
                    <Line type="monotone" dataKey={chart.dataKey} stroke={chart.color} strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel: strategy summary */}
      <div className="w-56 bg-white border-l border-slate-200 overflow-y-auto flex-shrink-0 p-3 space-y-3">
        <div className="section-card border-brand-200 bg-brand-50/20">
          <div className="px-3 py-2">
            <p className="text-xs font-semibold text-brand-700 mb-2">Enrichment Strategy</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Select patients in the <strong>{threshold}th percentile</strong> or above for predicted 3-year lung cancer incidence using ARTEMIS-RS v2.1 (rollout-based scoring).
            </p>
          </div>
        </div>
        <div className="space-y-1.5">
          {[
            { l: 'Scoring method', v: 'Rollout-based' },
            { l: 'Model version', v: 'ARTEMIS-RS v2.1' },
            { l: 'Patients scored', v: '35,600' },
            { l: 'Current threshold', v: `${threshold}th pctile` },
            { l: 'Enriched N', v: current.n.toLocaleString() },
            { l: 'Est. event rate', v: `${(current.eventRate * 100).toFixed(1)}%` },
            { l: 'Median TTE', v: '22.4 mo' },
          ].map(r => (
            <div key={r.l} className="flex justify-between items-center py-1 border-b border-slate-100 last:border-0">
              <span className="text-2xs text-slate-500">{r.l}</span>
              <span className="text-2xs font-semibold text-slate-800 tabular-nums">{r.v}</span>
            </div>
          ))}
        </div>
        {threshold >= 85 && (
          <div className="alert-warning">
            <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" />
            <span>Threshold too restrictive — N &lt;5,000. Accrual risk high.</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── HYBRID TAB ───────────────────────────────────────────────────────────────

// ─── HYBRID TAB ───────────────────────────────────────────────────────────────

const STEP_LIBRARY = [
  { id: 'rules-elig', label: 'Rules-based Eligibility', type: 'rules', description: 'Apply inclusion/exclusion criteria from the Rules tab', color: 'emerald', n: 35600, eventRate: 0.028, repScore: 92 },
  { id: 'risk-enrich', label: 'AI Risk Enrichment', type: 'risk', description: 'Apply ARTEMIS-RS threshold to select high-risk patients', color: 'brand', n: 31450, eventRate: 0.071, repScore: 74 },
  { id: 'age-filter', label: 'Age Stratum Filter', type: 'filter', description: 'Restrict to age 55–75 (peak incidence window)', color: 'amber', n: 27200, eventRate: 0.082, repScore: 69 },
  { id: 'smoking-filter', label: 'Smoking History Filter', type: 'filter', description: 'Require ≥30 pack-years (higher specificity)', color: 'amber', n: 24800, eventRate: 0.091, repScore: 63 },
  { id: 'site-avail', label: 'Site Availability', type: 'operational', description: 'Restrict to patients at active enrollment sites', color: 'blue', n: 29100, eventRate: 0.073, repScore: 76 },
  { id: 'imaging-hx', label: 'Prior Imaging History', type: 'filter', description: 'Require ≥1 chest CT in prior 36 months', color: 'amber', n: 26500, eventRate: 0.085, repScore: 67 },
];

const DEFAULT_PIPELINE = ['rules-elig', 'risk-enrich'];

function HybridTab() {
  const [pipeline, setPipeline] = useState(DEFAULT_PIPELINE);
  const [sequence, setSequence] = useState('rules-first'); // 'rules-first' | 'risk-first'
  const [dragIdx, setDragIdx] = useState(null);

  const SOURCE_N = 142800;

  // Compute funnel metrics at each step
  const computeFunnel = () => {
    const steps = [{ label: 'Source Population', n: SOURCE_N, eventRate: 0.018, repScore: 100, type: 'source', color: 'slate' }];
    let currentN = SOURCE_N;

    // Sort pipeline based on sequence preference
    const orderedPipeline = [...pipeline];
    if (sequence === 'risk-first') {
      const riskIdx = orderedPipeline.indexOf('risk-enrich');
      const rulesIdx = orderedPipeline.indexOf('rules-elig');
      if (riskIdx > -1 && rulesIdx > -1 && riskIdx > rulesIdx) {
        orderedPipeline.splice(rulesIdx, 1);
        orderedPipeline.splice(orderedPipeline.indexOf('risk-enrich'), 0, 'rules-elig');
        // swap
        const tmp = orderedPipeline.indexOf('rules-elig');
        orderedPipeline[tmp] = 'risk-enrich';
        orderedPipeline[orderedPipeline.indexOf('risk-enrich', tmp + 1)] = 'rules-elig';
      }
    }

    orderedPipeline.forEach(stepId => {
      const step = STEP_LIBRARY.find(s => s.id === stepId);
      if (!step) return;
      // Simulate progressive retention
      const retentionRate = step.n / SOURCE_N;
      currentN = Math.round(currentN * retentionRate * (1 + Math.random() * 0.05));
      currentN = Math.max(currentN, 1000);
      steps.push({
        id: step.id,
        label: step.label,
        n: currentN,
        eventRate: step.eventRate,
        repScore: step.repScore,
        type: step.type,
        color: step.color,
        description: step.description,
      });
    });
    return steps;
  };

  const funnel = computeFunnel();
  const available = STEP_LIBRARY.filter(s => !pipeline.includes(s.id));

  const addStep = (id) => setPipeline(prev => [...prev, id]);
  const removeStep = (id) => setPipeline(prev => prev.filter(s => s !== id));
  const moveStep = (fromIdx, toIdx) => {
    setPipeline(prev => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const finalStep = funnel[funnel.length - 1];

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: Pipeline Builder */}
      <div className="w-64 bg-white border-r border-slate-200 overflow-y-auto flex-shrink-0 p-3 space-y-4">
        <div>
          <p className="text-xs font-semibold text-slate-700 mb-1">Pipeline Builder</p>
          <p className="text-2xs text-slate-400">Drag to reorder. Click + to add steps.</p>
        </div>

        {/* Sequence toggle */}
        <div>
          <label className="text-2xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Sequence</label>
          <div className="flex gap-1.5">
            {[['rules-first', 'Rules → Risk'], ['risk-first', 'Risk → Rules']].map(([v, l]) => (
              <button key={v} onClick={() => setSequence(v)}
                className={`flex-1 px-2 py-1.5 rounded text-2xs font-medium border transition-colors ${
                  sequence === v ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}>{l}</button>
            ))}
          </div>
        </div>

        {/* Active pipeline */}
        <div>
          <label className="text-2xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
            Active Steps ({pipeline.length})
          </label>
          <div className="space-y-1.5">
            {pipeline.map((stepId, idx) => {
              const step = STEP_LIBRARY.find(s => s.id === stepId);
              if (!step) return null;
              const colorMap = { emerald: 'border-emerald-300 bg-emerald-50', brand: 'border-brand-300 bg-brand-50', amber: 'border-amber-300 bg-amber-50', blue: 'border-blue-300 bg-blue-50' };
              return (
                <div
                  key={stepId}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => { if (dragIdx !== null) moveStep(dragIdx, idx); setDragIdx(null); }}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-md border ${colorMap[step.color] || 'border-slate-200 bg-white'} cursor-grab active:cursor-grabbing`}
                >
                  <GripVertical className="w-3 h-3 text-slate-300 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-2xs font-semibold text-slate-700 truncate">{step.label}</p>
                    <p className="text-2xs text-slate-400 truncate">{step.description}</p>
                  </div>
                  <button onClick={() => removeStep(stepId)} className="btn-ghost p-0.5 hover:text-red-500 flex-shrink-0">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Available steps */}
        {available.length > 0 && (
          <div>
            <label className="text-2xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
              Available Steps
            </label>
            <div className="space-y-1">
              {available.map(step => (
                <button key={step.id} onClick={() => addStep(step.id)}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md border border-dashed border-slate-200 hover:border-brand-300 hover:bg-brand-50/30 transition-colors text-left">
                  <Plus className="w-3 h-3 text-slate-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-2xs font-semibold text-slate-600 truncate">{step.label}</p>
                    <p className="text-2xs text-slate-400 truncate">{step.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Center: Funnel + Comparison */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Hybrid Cohort Pipeline</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {pipeline.length} step{pipeline.length > 1 ? 's' : ''} · {sequence === 'rules-first' ? 'Rules → Risk' : 'Risk → Rules'} sequence
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="kpi-card border-emerald-200 bg-emerald-50/30 px-3 py-1.5">
              <div className="kpi-label">Final N</div>
              <div className="kpi-value text-base text-emerald-700">{finalStep.n.toLocaleString()}</div>
            </div>
            <div className="kpi-card border-brand-200 bg-brand-50/30 px-3 py-1.5">
              <div className="kpi-label">Event Rate</div>
              <div className="kpi-value text-base text-brand-700">{(finalStep.eventRate * 100).toFixed(1)}%</div>
            </div>
            <div className="kpi-card px-3 py-1.5">
              <div className="kpi-label">Rep. Score</div>
              <div className="kpi-value text-base">{finalStep.repScore}/100</div>
            </div>
          </div>
        </div>

        {/* Funnel visualization */}
        <div className="section-card">
          <div className="section-header">
            <h3 className="section-title">Pipeline Funnel</h3>
            <span className="text-xs text-slate-400">{funnel.length} stages</span>
          </div>
          <div className="p-6">
            <div className="flex items-stretch gap-0">
              {funnel.map((step, i) => {
                const widthPct = Math.max(20, (step.n / SOURCE_N) * 100);
                const colorMap = {
                  source: 'bg-slate-100 border-slate-300 text-slate-600',
                  rules: 'bg-emerald-50 border-emerald-200 text-emerald-700',
                  risk: 'bg-brand-50 border-brand-300 text-brand-700',
                  filter: 'bg-amber-50 border-amber-200 text-amber-700',
                  operational: 'bg-blue-50 border-blue-200 text-blue-700',
                };
                return (
                  <React.Fragment key={i}>
                    <div className="flex-1 flex flex-col items-center gap-1.5">
                      <div className={`w-full border-2 rounded-lg p-2.5 text-center transition-all ${colorMap[step.type] || colorMap.source}`}
                        style={{ maxWidth: `${widthPct}%`, margin: '0 auto', minWidth: '60px' }}>
                        <div className="text-lg font-bold tabular-nums">{step.n.toLocaleString()}</div>
                        <div className="text-2xs font-semibold mt-0.5 leading-tight">{step.label}</div>
                      </div>
                      {i > 0 && (
                        <div className="text-2xs text-slate-400 font-medium tabular-nums">
                          {((step.n / funnel[i - 1].n) * 100).toFixed(0)}% retained
                        </div>
                      )}
                    </div>
                    {i < funnel.length - 1 && (
                      <div className="flex items-center px-1.5 flex-shrink-0">
                        <ArrowRight className="w-4 h-4 text-slate-300" />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step-by-step comparison */}
        <div className="section-card">
          <div className="section-header">
            <h3 className="section-title">Step-by-Step Comparison</h3>
            <span className="text-xs text-slate-400">Metrics at each pipeline stage</span>
          </div>
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>Type</th>
                  <th>N</th>
                  <th>Δ N</th>
                  <th>Event Rate</th>
                  <th>Uplift vs Source</th>
                  <th>Rep. Score</th>
                </tr>
              </thead>
              <tbody>
                {funnel.map((step, i) => {
                  const prev = i > 0 ? funnel[i - 1] : null;
                  const deltaN = prev ? step.n - prev.n : 0;
                  const uplift = step.eventRate / funnel[0].eventRate;
                  const typeLabel = { source: 'Source', rules: 'Rules', risk: 'AI Risk', filter: 'Filter', operational: 'Operational' };
                  const typeBadge = { source: 'badge-slate', rules: 'badge-green', risk: 'badge-blue', filter: 'badge-amber', operational: 'bg-blue-50 text-blue-700' };
                  return (
                    <tr key={i} className={i === funnel.length - 1 ? 'bg-brand-50/30' : ''}>
                      <td className="font-medium text-slate-700">
                        {step.label}
                        {i === funnel.length - 1 && <span className="badge badge-blue ml-1">Final</span>}
                      </td>
                      <td><span className={`badge ${typeBadge[step.type] || 'badge-slate'}`}>{typeLabel[step.type]}</span></td>
                      <td className="tabular-nums font-semibold">{step.n.toLocaleString()}</td>
                      <td className={`tabular-nums ${deltaN < 0 ? 'text-red-600' : deltaN > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {i === 0 ? '—' : `${deltaN > 0 ? '+' : ''}${deltaN.toLocaleString()}`}
                      </td>
                      <td className="tabular-nums font-semibold text-brand-600">{(step.eventRate * 100).toFixed(1)}%</td>
                      <td className="tabular-nums">
                        {i === 0 ? '—' : <span className="text-emerald-600">+{((uplift - 1) * 100).toFixed(0)}%</span>}
                      </td>
                      <td className={`tabular-nums ${step.repScore >= 70 ? 'text-slate-700' : 'text-amber-600 font-semibold'}`}>
                        {step.repScore}/100
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="alert-info">
          <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          <span>Add or remove pipeline steps on the left to explore different hybrid strategies. Drag steps to reorder. The funnel and comparison table update automatically.</span>
        </div>
      </div>

      {/* Right: Summary */}
      <div className="w-52 bg-white border-l border-slate-200 overflow-y-auto flex-shrink-0 p-3 space-y-3">
        <div className="section-card border-brand-200 bg-brand-50/20">
          <div className="px-3 py-2">
            <p className="text-xs font-semibold text-brand-700 mb-2">Current Pipeline</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              {pipeline.length}-step hybrid strategy using <strong>{sequence === 'rules-first' ? 'rules-first' : 'risk-first'}</strong> sequencing.
            </p>
          </div>
        </div>
        <div className="space-y-1.5">
          {[
            { l: 'Source N', v: SOURCE_N.toLocaleString() },
            { l: 'Pipeline steps', v: pipeline.length },
            { l: 'Final N', v: finalStep.n.toLocaleString() },
            { l: 'Retention', v: `${((finalStep.n / SOURCE_N) * 100).toFixed(1)}%` },
            { l: 'Event rate', v: `${(finalStep.eventRate * 100).toFixed(1)}%` },
            { l: 'Uplift vs source', v: `+${(((finalStep.eventRate / funnel[0].eventRate) - 1) * 100).toFixed(0)}%` },
            { l: 'Rep. score', v: `${finalStep.repScore}/100` },
          ].map(r => (
            <div key={r.l} className="flex justify-between items-center py-1 border-b border-slate-100 last:border-0">
              <span className="text-2xs text-slate-500">{r.l}</span>
              <span className="text-2xs font-semibold text-slate-800 tabular-nums">{r.v}</span>
            </div>
          ))}
        </div>
        {finalStep.repScore < 70 && (
          <div className="alert-warning">
            <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" />
            <span>Rep. score below 70. Consider removing a filter step.</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── PROMPT DRAFT TAB ─────────────────────────────────────────────────────────

function PromptDraftTab({ setPage }) {
  return (
    <div className="p-4 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {/* Original prompt */}
        <div className="section-card">
          <div className="section-header">
            <h3 className="section-title">Original Study Prompt</h3>
            <button onClick={() => setPage('intent')} className="btn-ghost text-xs"><Edit2 className="w-3 h-3" />Edit in Study Intent</button>
          </div>
          <div className="p-3">
            <div className="bg-slate-50 border border-slate-200 rounded-md p-3 text-xs text-slate-600 leading-relaxed italic">
              "We are designing a Phase II/III clinical trial for early detection of lung cancer. We want to identify high-risk adults aged 50–80 with significant smoking history who haven't previously been diagnosed with lung cancer. The trial will use LDCT screening on an enriched cohort selected by an AI risk model…"
            </div>
          </div>
        </div>

        {/* Parsed intent */}
        <div className="section-card">
          <div className="section-header">
            <h3 className="section-title">Parsed Study Intent</h3>
            <button className="btn-ghost text-xs"><RefreshCw className="w-3 h-3" />Regenerate</button>
          </div>
          <div className="p-3 space-y-2">
            {[
              { label: 'Objective', value: 'Demonstrate AI enrichment improves NSCLC incidence in LDCT screening', accepted: true },
              { label: 'Target condition', value: 'Primary lung malignancy (NSCLC)', accepted: true },
              { label: 'Population', value: 'Adults 50–80, ≥20 pack-years, active/recent smoker', accepted: true },
              { label: 'Enrichment intent', value: '≥65th pctile predicted 3-year incidence (ARTEMIS-RS v2.1)', accepted: true },
              { label: 'Exclusions', value: 'Prior lung Dx, active malignancy, ESRD, recent CT', accepted: false },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className={`w-3.5 h-3.5 rounded-full flex-shrink-0 mt-0.5 flex items-center justify-center ${item.accepted ? 'bg-emerald-100' : 'bg-amber-100'}`}>
                  {item.accepted
                    ? <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                    : <AlertTriangle className="w-2.5 h-2.5 text-amber-600" />
                  }
                </div>
                <div>
                  <span className="text-2xs font-semibold text-slate-500">{item.label}: </span>
                  <span className="text-2xs text-slate-700">{item.value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pinned sections */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Pinned / Locked Sections</h3>
          <span className="text-xs text-slate-400">These sections are locked and will not change on regeneration</span>
        </div>
        <div className="px-4 py-3 flex gap-3 flex-wrap">
          {[
            { label: 'Study objective', locked: true },
            { label: 'Target condition', locked: true },
            { label: 'Risk horizon (36 mo)', locked: false },
            { label: 'Exclusions', locked: false },
          ].map((s, i) => (
            <div key={i} className={`flex items-center gap-1.5 px-2.5 py-1.5 border rounded-md text-xs font-medium ${s.locked ? 'bg-brand-50 border-brand-200 text-brand-700' : 'bg-white border-slate-200 text-slate-500'}`}>
              {s.locked ? <Lock className="w-3 h-3" /> : <div className="w-3 h-3 border border-slate-300 rounded" />}
              {s.label}
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setPage('cohort-rules')} className="btn-primary">Convert to Rules →</button>
        <button onClick={() => setPage('cohort-hybrid')} className="btn-secondary">Convert to Hybrid →</button>
        <button onClick={() => setPage('endpoints')} className="btn-secondary">Promote endpoint suggestion to Endpoint Studio →</button>
      </div>
    </div>
  );
}

import { Edit2, Lock } from 'lucide-react';

// ─── MAIN EXPORT ─────────────────────────────────────────────────────────────

const TAB_LABELS = {
  'cohort-draft': 'Prompt Draft',
  'cohort-rules': 'Rules',
  'cohort-risk': 'Future Risk',
  'cohort-hybrid': 'Hybrid',
};

export default function CohortBuilder({ tab, setPage }) {
  const tabs = ['cohort-draft', 'cohort-rules', 'cohort-risk', 'cohort-hybrid'];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Tab bar */}
      <div className="bg-white border-b border-slate-200 px-4 flex items-center gap-0 flex-shrink-0">
        <div className="flex items-center gap-1 mr-3">
          <Layers className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-semibold text-slate-600">Cohort Builder</span>
        </div>
        <div className="h-5 w-px bg-slate-200 mr-3" />
        {tabs.map(t => (
          <button
            key={t}
            onClick={() => setPage(t)}
            className={`px-4 py-2.5 text-xs font-medium border-b-2 transition-colors ${
              tab === t
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-200'
            }`}
          >
            {TAB_LABELS[t]}
          </button>
        ))}
        <div className="flex-1" />
        <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
          <span className="kpi-label">Eligible N</span>
          <span className="font-bold tabular-nums text-emerald-600">35,600</span>
          <span className="mx-1 text-slate-300">→</span>
          <span className="kpi-label">Enriched N</span>
          <span className="font-bold tabular-nums text-brand-600">31,450</span>
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-hidden">
        {tab === 'cohort-draft' && <PromptDraftTab setPage={setPage} />}
        {tab === 'cohort-rules' && <RulesTab />}
        {tab === 'cohort-risk' && <FutureRiskTab />}
        {tab === 'cohort-hybrid' && <HybridTab />}
      </div>
    </div>
  );
}
