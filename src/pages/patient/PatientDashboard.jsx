import React, { useState } from 'react';
import {
  AlertTriangle, ChevronDown, ChevronUp, ChevronRight, TrendingUp,
  Activity, Bookmark, BookmarkCheck, Clock, Info, Sparkles, Eye
} from 'lucide-react';
import {
  mockPatient, futureConditions, rollouts, tteHistogram,
  rolloutTimelines, defaultPositiveRolloutTimeline, defaultNegativeRolloutTimeline
} from '../../data/patientData';

/* ─── Uncertainty badge ──────────────────────────────────────────────────── */

function UncertaintyBadge({ level }) {
  const cls = level === 'High' ? 'badge-amber' : level === 'Low' ? 'badge-green' : 'badge-slate';
  return <span className={`badge ${cls}`}>{level}</span>;
}

/* ─── Condition card with expandable rollouts ─────────────────────────────── */

function ConditionCard({ fc, expanded, onToggle, onViewRollout }) {
  const isTarget = fc.type === 'target';
  const relevantRollouts = rollouts.filter(r => r.positive).slice(0, 6);

  return (
    <div className={`section-card border transition-all ${
      expanded ? 'border-teal-400 ring-1 ring-teal-200' :
      isTarget ? 'border-teal-200 bg-teal-50/20' : ''
    }`}>
      <button
        onClick={onToggle}
        className="w-full text-left px-4 py-3 space-y-2"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
              {isTarget && <span className="badge badge-blue text-2xs">Target</span>}
              {fc.enrichmentRelevant && <span className="badge badge-green text-2xs">Trial-relevant</span>}
              <UncertaintyBadge level={fc.uncertainty} />
            </div>
            <p className="text-xs font-semibold text-slate-800 leading-tight">{fc.condition}</p>
          </div>
          <div className="text-right flex-shrink-0 flex items-start gap-2">
            <div>
              <div className={`text-xl font-bold tabular-nums ${fc.probability >= 20 ? 'text-red-600' : fc.probability >= 10 ? 'text-amber-600' : 'text-slate-700'}`}>
                {fc.probability}%
              </div>
              <div className="text-2xs text-slate-400">probability</div>
            </div>
            {expanded ? <ChevronUp className="w-4 h-4 text-slate-400 mt-1" /> : <ChevronDown className="w-4 h-4 text-slate-400 mt-1" />}
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            style={{ width: `${Math.min(fc.probability * 3, 100)}%` }}
            className={`h-full rounded-full transition-all ${fc.probability >= 20 ? 'bg-red-400' : fc.probability >= 10 ? 'bg-amber-400' : 'bg-teal-400'}`}
          />
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-sm font-bold tabular-nums text-slate-700">{fc.medianTTE}</div>
            <div className="text-2xs text-slate-400">median TTE (mo)</div>
          </div>
          <div>
            <div className="text-sm font-bold tabular-nums text-slate-700">{fc.positiveRollouts}</div>
            <div className="text-2xs text-slate-400">of {fc.totalRollouts} rollouts</div>
          </div>
          <div>
            <div className="text-sm font-bold tabular-nums text-slate-700">{fc.p25TTE}–{fc.p75TTE}</div>
            <div className="text-2xs text-slate-400">IQR (mo)</div>
          </div>
        </div>
      </button>

      {/* Expanded: rollout list */}
      {expanded && (
        <div className="border-t border-slate-100 px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-2xs font-semibold text-slate-500 uppercase tracking-wide">
              Rollouts — click to view on timeline
            </p>
            <span className="text-2xs text-slate-400">{fc.positiveRollouts} positive / {fc.totalRollouts} total</span>
          </div>
          <div className="space-y-1">
            {relevantRollouts.map(r => (
              <button
                key={r.id}
                onClick={(e) => { e.stopPropagation(); onViewRollout(r); }}
                className="w-full flex items-center justify-between px-3 py-2 bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 rounded-md transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-2xs text-slate-500">{r.id}</span>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: r.clusterColor }} />
                    <span className="text-2xs text-slate-600">{r.cluster}</span>
                  </div>
                  <div className="flex gap-0.5">
                    {r.precursors.slice(0, 2).map(p => (
                      <span key={p} className="badge badge-slate text-2xs">{p}</span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {r.tte && <span className="text-xs font-semibold tabular-nums text-slate-600">{r.tte} mo</span>}
                  <span className={`badge text-2xs ${r.confidence === 'High' ? 'badge-green' : r.confidence === 'Moderate' ? 'badge-blue' : 'badge-amber'}`}>
                    {r.confidence}
                  </span>
                  <ChevronRight className="w-3 h-3 text-slate-300 group-hover:text-teal-500 transition-colors" />
                </div>
              </button>
            ))}
          </div>
          <p className="text-2xs text-slate-400 mt-2 italic">Showing 6 of {fc.positiveRollouts} positive rollouts</p>
        </div>
      )}
    </div>
  );
}

/* ─── PATIENT DASHBOARD ──────────────────────────────────────────────────── */

export default function PatientDashboard({ onViewTimeline, onBookmark, bookmarks, simulationResult }) {
  const [expandedCondition, setExpandedCondition] = useState(null);
  const isBookmarked = bookmarks?.some(b => b.id === mockPatient.id && !b.simulated);

  const handleViewRollout = (rollout) => {
    onViewTimeline(rollout.id);
  };

  const hasSimulation = !!simulationResult;

  return (
    <div className="p-5 space-y-5 max-w-[1100px] mx-auto">
      {/* Patient identity strip */}
      <div className="section-card">
        <div className="px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-lg font-bold flex-shrink-0">
              {mockPatient.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-800">{mockPatient.id}</h2>
                <span className="text-xs text-slate-400">{mockPatient.mrn}</span>
                {hasSimulation && (
                  <span className="badge bg-purple-50 text-purple-700 border border-purple-200 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Simulated
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-500">
                <span>{mockPatient.age}y · {mockPatient.sex}</span>
                <span>{mockPatient.race}</span>
                <span>{mockPatient.site}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Risk score */}
            <div className="bg-teal-50 border border-teal-200 rounded-lg px-4 py-2 text-center">
              <div className="text-2xl font-bold tabular-nums text-teal-700">{mockPatient.riskPercentile}th</div>
              <div className="text-2xs text-teal-500">ARTEMIS-RS pctile</div>
            </div>
            {/* Actions */}
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => onViewTimeline('history')}
                className="btn-primary text-xs bg-teal-600 hover:bg-teal-700"
              >
                <Eye className="w-3 h-3" /> View History
              </button>
              <button
                onClick={() => onBookmark(mockPatient, false)}
                className={`btn-secondary text-xs ${isBookmarked ? 'text-amber-600 border-amber-300 bg-amber-50' : ''}`}
              >
                {isBookmarked ? <BookmarkCheck className="w-3 h-3" /> : <Bookmark className="w-3 h-3" />}
                {isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Simulation result banner */}
      {hasSimulation && (
        <div className="section-card border-purple-200">
          <div className="px-5 py-4 flex items-center justify-between bg-purple-50/30">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm font-semibold text-purple-800">Simulation Complete</p>
                <p className="text-xs text-purple-600">
                  Predictions updated based on {simulationResult.editsCount} timeline edit{simulationResult.editsCount > 1 ? 's' : ''}.
                  New anchor: {simulationResult.newAnchor || 'original'}.
                </p>
              </div>
            </div>
            <button
              onClick={() => onBookmark({ ...mockPatient, id: `${mockPatient.id}-sim`, simulated: true }, true)}
              className="btn-primary text-xs bg-purple-600 hover:bg-purple-700"
            >
              <Bookmark className="w-3 h-3" /> Save Simulated Patient
            </button>
          </div>
        </div>
      )}

      {/* Future events risk */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-slate-500" />
            <h2 className="text-base font-semibold text-slate-800">Future Events Risk</h2>
          </div>
          <div className="flex items-center gap-3 text-2xs text-slate-400">
            <span>Horizon: {mockPatient.horizon}</span>
            <span>·</span>
            <span>{futureConditions[0].totalRollouts} rollouts</span>
            <span>·</span>
            <span>{mockPatient.modelVersion}</span>
          </div>
        </div>

        <div className="space-y-3">
          {futureConditions.map(fc => {
            // Show simulation deltas if available
            const delta = hasSimulation
              ? (fc.type === 'target' ? -4.5 : fc.id === 'fc2' ? +2.1 : fc.id === 'fc4' ? +1.8 : -0.3)
              : null;

            return (
              <div key={fc.id} className="relative">
                {delta !== null && (
                  <div className={`absolute -left-1 top-3 z-10 px-1.5 py-0.5 rounded text-2xs font-bold ${
                    delta < 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {delta > 0 ? '+' : ''}{delta}%
                  </div>
                )}
                <ConditionCard
                  fc={fc}
                  expanded={expandedCondition === fc.id}
                  onToggle={() => setExpandedCondition(expandedCondition === fc.id ? null : fc.id)}
                  onViewRollout={handleViewRollout}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom info */}
      <div className="alert-info">
        <Info className="w-3.5 h-3.5 flex-shrink-0" />
        <span>Probabilities estimated from {futureConditions[0].totalRollouts} simulated future rollouts ({mockPatient.modelVersion}). Click any event card to inspect individual rollouts, then click a rollout to view its timeline.</span>
      </div>
    </div>
  );
}
