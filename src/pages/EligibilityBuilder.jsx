import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Plus, X, AlertTriangle, CheckCircle2, Info, GripVertical, ChevronDown, ChevronRight, Filter } from 'lucide-react';
import { eligibilityRules, funnelData, screenFailDrivers } from '../data/mockData';

const DOMAIN_COLORS = {
  'Demographics': 'badge-blue',
  'Diagnosis History': 'badge-slate',
  'Medications / History': 'bg-purple-50 text-purple-700',
  'Utilization History': 'bg-teal-50 text-teal-700',
  'Comorbidities': 'bg-orange-50 text-orange-700',
  'Temporal Constraints': 'bg-pink-50 text-pink-700',
};

const RULE_LIBRARY = [
  { domain: 'Demographics', items: ['Age range', 'Sex/gender', 'Race/ethnicity filter', 'BMI range'] },
  { domain: 'Diagnosis History', items: ['ICD-10 code inclusion', 'ICD-10 code exclusion', 'Diagnosis date window', 'Comorbidity cluster'] },
  { domain: 'Labs / Biomarkers', items: ['Lab value threshold', 'Lab trend', 'Biomarker presence', 'eGFR cutoff'] },
  { domain: 'Medications', items: ['Active medication', 'Prior medication use', 'Medication class exclusion'] },
  { domain: 'Procedures', items: ['Procedure code', 'Imaging study', 'Surgical history'] },
  { domain: 'Temporal Constraints', items: ['Lookback window', 'Encounter frequency', 'Index event definition'] },
  { domain: 'Note-derived', items: ['Smoking history (NLP)', 'Functional status (NLP)', 'Symptom phenotype (NLP)'] },
];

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
        <div
          className={`h-full rounded-full ${value >= 0.9 ? 'bg-emerald-400' : value >= 0.75 ? 'bg-amber-400' : 'bg-red-400'}`}
          style={{ width: `${value * 100}%` }}
        />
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
          </div>
          <p className="text-2xs text-slate-500 mb-1.5">{rule.description}</p>
          <div className="grid grid-cols-3 gap-x-4 gap-y-1">
            <div>
              <span className="text-2xs text-slate-400">Source: </span>
              <span className="text-2xs text-slate-600">{rule.source}</span>
            </div>
            <div>
              <span className="text-2xs text-slate-400">Window: </span>
              <span className="text-2xs text-slate-600">{rule.window}</span>
            </div>
            <div>
              <span className="text-2xs text-slate-400">Attrition: </span>
              <span className="text-2xs font-semibold text-slate-700 tabular-nums">−{rule.attritionN?.toLocaleString()}</span>
            </div>
          </div>
          {expanded && (
            <div className="mt-2 pt-2 border-t border-slate-100 space-y-1.5">
              <div className="flex gap-4">
                <div>
                  <p className="text-2xs text-slate-400 mb-0.5">Confidence</p>
                  <ConfidencePip level={rule.confidence} />
                </div>
                <div className="flex-1">
                  <p className="text-2xs text-slate-400 mb-0.5">Computability</p>
                  <ComputabilityBar value={rule.computability} />
                </div>
              </div>
              {rule.params.length > 0 && (
                <div>
                  <p className="text-2xs text-slate-400 mb-1">Parameters</p>
                  <div className="flex flex-wrap gap-1.5">
                    {rule.params.map((p, i) => (
                      <div key={i} className="flex items-center gap-1 bg-white border border-slate-200 rounded px-2 py-0.5">
                        <span className="text-2xs text-slate-500">{p.label}:</span>
                        <span className="text-2xs font-semibold text-slate-700">{p.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button onClick={() => setExpanded(!expanded)} className="btn-ghost p-1">
            {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>
          <button className="btn-ghost p-1 hover:text-red-500">
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EligibilityBuilder() {
  const [libExpanded, setLibExpanded] = useState({ Demographics: true, 'Diagnosis History': true });

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: Rule Library */}
      <div className="w-48 bg-white border-r border-slate-200 overflow-y-auto flex-shrink-0 py-2">
        <div className="px-3 mb-2">
          <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Rule Library</p>
        </div>
        {RULE_LIBRARY.map(cat => (
          <div key={cat.domain}>
            <button
              onClick={() => setLibExpanded(e => ({ ...e, [cat.domain]: !e[cat.domain] }))}
              className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-slate-50"
            >
              <span className="text-xs font-medium text-slate-700">{cat.domain}</span>
              {libExpanded[cat.domain] ? <ChevronDown className="w-3 h-3 text-slate-400" /> : <ChevronRight className="w-3 h-3 text-slate-400" />}
            </button>
            {libExpanded[cat.domain] && (
              <div className="pl-4 pb-1">
                {cat.items.map(item => (
                  <button key={item} className="w-full text-left text-2xs text-slate-500 hover:text-brand-600 hover:bg-brand-50 px-2 py-1 rounded flex items-center gap-1">
                    <Plus className="w-2.5 h-2.5 flex-shrink-0" />
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Center: Criteria Builder */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Inclusion */}
        <div className="section-card">
          <div className="section-header">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <h3 className="section-title">Inclusion Criteria</h3>
              <span className="badge badge-green">{eligibilityRules.inclusion.length} rules</span>
            </div>
            <button className="btn-ghost text-xs">
              <Plus className="w-3 h-3" /> Add criterion
            </button>
          </div>
          <div className="p-3 space-y-2">
            {/* AND logic container */}
            <div className="border border-dashed border-slate-200 rounded-md p-2 space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xs font-bold text-slate-400 uppercase">AND</span>
                <div className="flex-1 h-px bg-slate-100" />
              </div>
              {eligibilityRules.inclusion.map(rule => (
                <RuleCard key={rule.id} rule={rule} type="inclusion" />
              ))}
            </div>
          </div>
        </div>

        {/* Exclusion */}
        <div className="section-card">
          <div className="section-header">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-400" />
              <h3 className="section-title">Exclusion Criteria</h3>
              <span className="badge badge-red">{eligibilityRules.exclusion.length} rules</span>
            </div>
            <button className="btn-ghost text-xs">
              <Plus className="w-3 h-3" /> Add criterion
            </button>
          </div>
          <div className="p-3 space-y-2">
            <div className="border border-dashed border-slate-200 rounded-md p-2 space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xs font-bold text-slate-400 uppercase">NOT</span>
                <div className="flex-1 h-px bg-slate-100" />
              </div>
              {eligibilityRules.exclusion.map(rule => (
                <RuleCard key={rule.id} rule={rule} type="exclusion" />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Live impact */}
      <div className="w-56 bg-white border-l border-slate-200 overflow-y-auto flex-shrink-0 p-3 space-y-3">
        <div>
          <p className="text-xs font-semibold text-slate-700 mb-2">Live Impact</p>
          <div className="grid grid-cols-1 gap-2">
            <div className="kpi-card">
              <div className="kpi-label">Source N</div>
              <div className="kpi-value text-base">142,800</div>
            </div>
            <div className="kpi-card border-emerald-200">
              <div className="kpi-label">Eligible N</div>
              <div className="kpi-value text-base text-emerald-700">35,600</div>
            </div>
            <div className="kpi-card border-amber-200">
              <div className="kpi-label">Screen-fail rate</div>
              <div className="kpi-value text-base text-amber-700">75.1%</div>
            </div>
          </div>
        </div>

        <div className="section-card">
          <div className="px-2 py-2 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-700">Attrition by Criterion</p>
          </div>
          <div className="p-2">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={screenFailDrivers.slice(0, 5)} layout="vertical" margin={{ top: 0, right: 4, bottom: 0, left: 0 }}>
                <XAxis type="number" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} tickFormatter={v => `${v.toLocaleString()}`} />
                <YAxis type="category" dataKey="criterion" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} width={80} />
                <Tooltip formatter={(v) => [v.toLocaleString(), 'Excluded']} />
                <Bar dataKey="n" fill="#3370e8" radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="section-card">
          <div className="px-2 py-2 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-700">Data Missingness Risk</p>
          </div>
          <div className="p-2 space-y-1.5">
            {[
              { field: 'Pack-year history', miss: 19 },
              { field: 'Smoking status', miss: 23 },
              { field: 'Race/ethnicity', miss: 11 },
              { field: 'BMI', miss: 7 },
            ].map((r, i) => (
              <div key={i}>
                <div className="flex justify-between text-2xs mb-0.5">
                  <span className="text-slate-500">{r.field}</span>
                  <span className={`tabular-nums font-medium ${r.miss > 15 ? 'text-amber-600' : 'text-slate-500'}`}>{r.miss}% missing</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${r.miss > 15 ? 'bg-amber-400' : 'bg-slate-300'}`} style={{ width: `${r.miss * 3}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
