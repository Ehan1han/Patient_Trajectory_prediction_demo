import React, { useState } from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, Edit3, RefreshCw, ChevronRight, Lock, Info } from 'lucide-react';
import { studyMeta, studyIntentPrompt, agentInterpretation } from '../data/mockData';

const QUICK_CHIPS = [
  'Adults without prior disease',
  'High future risk cohort',
  'Prevention trial',
  'Enriched screening population',
  'Broad base + risk ranking',
];

const EXAMPLES = [
  {
    label: 'Early diagnosis',
    text: 'We want to identify adults at high predicted risk of developing lung cancer within 3 years, using existing EHR data to select an enriched cohort for LDCT screening.',
  },
  {
    label: 'Prevention',
    text: 'Design a study to evaluate a chemoprevention agent in adults with elevated colorectal cancer risk, selecting patients based on prior adenoma history and future risk modeling.',
  },
  {
    label: 'Feasibility exploration',
    text: 'Assess the feasibility of an early pancreatic cancer detection trial in a community health system, using AI risk scoring to identify a tractable high-risk cohort.',
  },
];

function ConfidenceChip({ level }) {
  const map = {
    High: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Moderate: 'bg-amber-50 text-amber-700 border-amber-200',
    Low: 'bg-red-50 text-red-700 border-red-200',
  };
  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded border text-2xs font-medium ${map[level]}`}>
      {level} confidence
    </span>
  );
}

function InterpretationCard({ item, onAccept, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(item.value);

  return (
    <div className={`border rounded-md ${item.accepted ? 'border-emerald-200 bg-emerald-50/20' : item.ambiguous ? 'border-amber-200 bg-amber-50/20' : 'border-slate-200 bg-white'}`}>
      <div className="px-3 py-2">
        <div className="flex items-start justify-between gap-2 mb-1">
          <span className="text-2xs font-semibold text-slate-500 uppercase tracking-wide">{item.label}</span>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <ConfidenceChip level={item.confidence} />
            {item.accepted
              ? <span className="badge badge-green flex items-center gap-0.5"><CheckCircle2 className="w-2.5 h-2.5" />Accepted</span>
              : <button onClick={() => onAccept(item.id)} className="badge bg-brand-50 text-brand-700 border border-brand-200 hover:bg-brand-100 transition-colors cursor-pointer flex items-center gap-0.5">Accept</button>
            }
            <button onClick={() => setEditing(!editing)} className="btn-ghost p-0.5">
              <Edit3 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {editing ? (
          <textarea
            className="w-full text-xs border border-brand-300 rounded p-2 focus:outline-none focus:ring-1 focus:ring-brand-400 resize-none"
            rows={3}
            value={val}
            onChange={e => setVal(e.target.value)}
            onBlur={() => setEditing(false)}
            autoFocus
          />
        ) : (
          <p className="text-xs text-slate-700">{val}</p>
        )}

        {item.ambiguous && (
          <div className="mt-1.5 flex items-start gap-1.5 bg-amber-50 border border-amber-200 rounded px-2 py-1">
            <AlertTriangle className="w-3 h-3 text-amber-500 flex-shrink-0 mt-0.5" />
            <span className="text-2xs text-amber-700">{item.ambiguityNote}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function StudyIntent({ setPage }) {
  const [prompt, setPrompt] = useState(studyIntentPrompt);
  const [interpretations, setInterpretations] = useState(agentInterpretation);
  const [parsed, setParsed] = useState(true);

  const handleAccept = (id) => {
    setInterpretations(prev => prev.map(i => i.id === id ? { ...i, accepted: true, ambiguous: false } : i));
  };

  const acceptedCount = interpretations.filter(i => i.accepted).length;
  const ambiguousCount = interpretations.filter(i => i.ambiguous).length;

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: Prompt Composer */}
      <div className="w-72 bg-white border-r border-slate-200 flex flex-col flex-shrink-0 overflow-y-auto p-4 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-800 mb-1">Study Intent</h2>
          <p className="text-2xs text-slate-400 leading-relaxed">Describe the study in natural language. The system will interpret your intent into structured protocol components.</p>
        </div>

        {/* Quick-start chips */}
        <div>
          <p className="text-2xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Quick-start</p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_CHIPS.map(chip => (
              <button key={chip} className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-2xs text-slate-600 hover:border-brand-300 hover:text-brand-700 hover:bg-brand-50 transition-colors">
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Prompt input */}
        <div>
          <p className="text-2xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Your Prompt</p>
          <textarea
            className="w-full text-xs border border-slate-200 rounded-md p-2.5 resize-none focus:outline-none focus:ring-1 focus:ring-brand-400 focus:border-brand-400 text-slate-700 leading-relaxed"
            rows={8}
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Describe the study intent, target population, and what you're trying to show…"
          />
        </div>

        <button className="btn-primary w-full justify-center">
          <Sparkles className="w-3.5 h-3.5" />
          Interpret Study Intent
        </button>

        <button className="btn-secondary w-full justify-center">
          <RefreshCw className="w-3.5 h-3.5" />
          Regenerate Draft
        </button>

        {/* Helper fields */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <p className="text-2xs font-semibold text-slate-500 uppercase tracking-wide">Structured Helpers</p>
          {[
            { label: 'Target Disease', placeholder: 'e.g. NSCLC, pancreatic cancer' },
            { label: 'Horizon', placeholder: 'e.g. 36 months' },
            { label: 'Objective', placeholder: 'e.g. improve early detection yield' },
            { label: 'Endpoint preference', placeholder: 'e.g. incidence, time to diagnosis' },
          ].map(f => (
            <div key={f.label}>
              <label className="text-2xs font-medium text-slate-500 mb-0.5 block">{f.label}</label>
              <input type="text" placeholder={f.placeholder}
                className="w-full text-2xs border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-400 text-slate-700" />
            </div>
          ))}
        </div>

        {/* Examples */}
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <p className="text-2xs font-semibold text-slate-500 uppercase tracking-wide">Examples</p>
          {EXAMPLES.map(e => (
            <button key={e.label} onClick={() => setPrompt(e.text)}
              className="w-full text-left p-2 bg-slate-50 border border-slate-200 rounded hover:border-brand-300 hover:bg-brand-50 transition-colors">
              <div className="text-2xs font-semibold text-slate-600 mb-0.5">{e.label}</div>
              <div className="text-2xs text-slate-400 line-clamp-2">{e.text}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Center: Agent Interpretation */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Status bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-semibold text-slate-800">Agent Interpretation</h3>
            <span className="badge badge-green flex items-center gap-0.5"><CheckCircle2 className="w-3 h-3" />{acceptedCount}/{interpretations.length} accepted</span>
            {ambiguousCount > 0 && <span className="badge badge-amber flex items-center gap-0.5"><AlertTriangle className="w-3 h-3" />{ambiguousCount} need review</span>}
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-secondary text-xs">Accept All</button>
            <button
              onClick={() => setPage('cohort-draft')}
              className="btn-primary text-xs"
            >
              Proceed to Cohort Builder <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="alert-info">
          <Sparkles className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          <span>The system has interpreted your prompt into structured study components. Review each item, resolve ambiguities, and accept before proceeding to the Cohort Builder.</span>
        </div>

        <div className="space-y-2">
          {interpretations.map(item => (
            <InterpretationCard key={item.id} item={item} onAccept={handleAccept} />
          ))}
        </div>
      </div>

      {/* Right: Structured Draft Preview */}
      <div className="w-60 bg-white border-l border-slate-200 overflow-y-auto flex-shrink-0 p-3 space-y-3">
        <div>
          <p className="text-xs font-semibold text-slate-700 mb-1">Structured Draft</p>
          <p className="text-2xs text-slate-400">Machine-translated study objects. Review and edit before proceeding.</p>
        </div>

        {/* Inclusion criteria draft */}
        <div className="section-card">
          <div className="px-2 py-1.5 border-b border-slate-100 flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-700">Inclusion Draft</p>
            <span className="badge badge-green">4 rules</span>
          </div>
          <div className="p-2 space-y-1">
            {['Age 50–80', '≥20 pack-years', 'Active/recent smoker', '≥2 encounters / 24 mo'].map(r => (
              <div key={r} className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                <span className="text-2xs text-slate-600">{r}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Exclusion criteria draft */}
        <div className="section-card">
          <div className="px-2 py-1.5 border-b border-slate-100 flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-700">Exclusion Draft</p>
            <span className="badge badge-red">4 rules</span>
          </div>
          <div className="p-2 space-y-1">
            {['Prior lung cancer', 'Active malignancy ×5yr', 'ESRD / hepatic failure', 'CT chest ×6 mo'].map(r => (
              <div key={r} className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full border-2 border-red-300 flex-shrink-0" />
                <span className="text-2xs text-slate-600">{r}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Future risk rule */}
        <div className="section-card border-brand-200">
          <div className="px-2 py-1.5 border-b border-brand-100 bg-brand-50/30 flex items-center justify-between">
            <p className="text-xs font-semibold text-brand-700">Future Risk</p>
            <span className="badge badge-blue">ARTEMIS-RS</span>
          </div>
          <div className="p-2">
            <p className="text-2xs text-slate-600">≥65th percentile predicted 3-year NSCLC incidence</p>
            <p className="text-2xs text-slate-400 mt-1">Model v2.1 · Horizon: 36 months</p>
          </div>
        </div>

        {/* Endpoint suggestions */}
        <div className="section-card">
          <div className="px-2 py-1.5 border-b border-slate-100 flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-700">Endpoint Suggestions</p>
          </div>
          <div className="p-2 space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="tag-primary">primary</span>
              <span className="text-2xs text-slate-600">NSCLC incidence / 36 mo</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="tag-secondary">secondary</span>
              <span className="text-2xs text-slate-600">Stage I/II at diagnosis</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="tag-secondary">secondary</span>
              <span className="text-2xs text-slate-600">False-positive workup burden</span>
            </div>
          </div>
        </div>

        {/* Candidate N */}
        <div className="section-card border-brand-200 bg-brand-50/20">
          <div className="p-2 text-center">
            <p className="text-2xs text-slate-400 mb-0.5">Estimated candidate N</p>
            <p className="text-2xl font-bold tabular-nums text-brand-600">~31,500</p>
            <p className="text-2xs text-slate-400 mt-0.5">after eligibility + 65th pctile</p>
          </div>
        </div>

        <div className="alert-warning">
          <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" />
          <span>2 interpretation items still need review before proceeding.</span>
        </div>
      </div>
    </div>
  );
}
