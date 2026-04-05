import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Cell
} from 'recharts';
import {
  ChevronDown, ChevronRight, X, AlertTriangle, Info,
  TrendingUp, Activity, CheckCircle2, Circle
} from 'lucide-react';
import {
  futureConditions, pathwayClusters, rollouts, tteHistogram, mockPatient
} from '../../data/patientData';

function UncertaintyBadge({ level }) {
  const cls = level === 'High' ? 'badge-amber' : level === 'Low' ? 'badge-green' : 'badge-slate';
  return <span className={`badge ${cls}`}>{level} uncertainty</span>;
}

function ConditionCard({ fc, selected, onSelect }) {
  const isTarget = fc.type === 'target';
  return (
    <button
      onClick={() => onSelect(fc)}
      className={`w-full text-left section-card border transition-all hover:shadow-sm ${
        selected?.id === fc.id ? 'border-teal-400 ring-1 ring-teal-300' : isTarget ? 'border-teal-200 bg-teal-50/20' : ''
      }`}
    >
      <div className="px-4 py-3 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 mb-0.5">
              {isTarget && <span className="badge badge-blue text-2xs">Target</span>}
              {fc.enrichmentRelevant && <span className="badge badge-green text-2xs">Trial-relevant</span>}
            </div>
            <p className="text-xs font-semibold text-slate-800 leading-tight">{fc.condition}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <div className={`text-xl font-bold tabular-nums ${fc.probability >= 20 ? 'text-red-600' : fc.probability >= 10 ? 'text-amber-600' : 'text-slate-700'}`}>
              {fc.probability}%
            </div>
            <div className="text-2xs text-slate-400">probability</div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div style={{ width: `${Math.min(fc.probability * 3, 100)}%` }}
            className={`h-full rounded-full ${fc.probability >= 20 ? 'bg-red-400' : fc.probability >= 10 ? 'bg-amber-400' : 'bg-teal-400'}`} />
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
            <UncertaintyBadge level={fc.uncertainty} />
          </div>
        </div>

        {fc.severity && (
          <p className="text-2xs text-slate-500 italic">{fc.severity}</p>
        )}
      </div>
    </button>
  );
}

function ClusterCard({ c }) {
  return (
    <div className="section-card">
      <div className="px-3 py-2.5 space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: c.color }} />
            <span className="text-xs font-semibold text-slate-800">{c.label}</span>
          </div>
          <span className="text-sm font-bold tabular-nums text-slate-700">{c.prevalence}%</span>
        </div>
        <p className="text-2xs text-slate-500 leading-tight">{c.description}</p>
        <div className="flex gap-3 text-2xs text-slate-400">
          <span>{c.rolloutCount} rollouts</span>
          <span>Median TTE {c.medianTTE} mo</span>
        </div>
        <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
          <div style={{ width: `${c.prevalence}%`, backgroundColor: c.color }} className="h-full rounded-full" />
        </div>
      </div>
    </div>
  );
}

function RolloutRow({ r, onSelect, selected }) {
  return (
    <tr
      className={`cursor-pointer hover:bg-slate-50 ${selected?.id === r.id ? 'bg-teal-50' : ''}`}
      onClick={() => onSelect(r)}
    >
      <td className="font-mono text-2xs text-slate-500">{r.id}</td>
      <td>
        <span className={`badge ${r.positive ? 'badge-red' : 'badge-green'} text-2xs`}>
          {r.positive ? 'Yes' : 'No'}
        </span>
      </td>
      <td className="tabular-nums text-xs">{r.tte ? `${r.tte} mo` : '—'}</td>
      <td>
        <div className="flex items-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: r.clusterColor }} />
          <span className="text-2xs text-slate-600 truncate max-w-28">{r.cluster}</span>
        </div>
      </td>
      <td>
        <div className="flex flex-wrap gap-0.5">
          {r.precursors.slice(0, 2).map(p => (
            <span key={p} className="badge badge-slate text-2xs truncate max-w-20">{p}</span>
          ))}
        </div>
      </td>
      <td>
        <span className={`badge text-2xs ${r.confidence === 'High' ? 'badge-green' : r.confidence === 'Moderate' ? 'badge-blue' : 'badge-amber'}`}>
          {r.confidence}
        </span>
      </td>
    </tr>
  );
}

export default function TrajectoryAudit() {
  const [selectedCondition, setSelectedCondition] = useState(futureConditions[0]);
  const [selectedRollout, setSelectedRollout] = useState(null);
  const [filterPositive, setFilterPositive] = useState(false);
  const [sortBy, setSortBy] = useState('tte');

  const visibleRollouts = rollouts
    .filter(r => !filterPositive || r.positive)
    .sort((a, b) => {
      if (sortBy === 'tte') return (a.tte ?? 999) - (b.tte ?? 999);
      if (sortBy === 'confidence') return a.confidence.localeCompare(b.confidence);
      return 0;
    });

  const positiveRollouts = rollouts.filter(r => r.positive);

  return (
    <div className="flex h-full overflow-hidden">
      {/* Main canvas */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Layer A: Future condition cards */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-slate-800">Future Risk Summary</h2>
            <div className="flex items-center gap-2">
              <span className="text-2xs text-slate-400">Horizon: {mockPatient.horizon}</span>
              <span className="text-2xs text-slate-400">·</span>
              <span className="text-2xs text-slate-400">{rollouts.length > 0 ? rollouts[0].id.split('-')[0] : 'R'} · {futureConditions[0].totalRollouts} total rollouts</span>
              <span className="text-2xs text-slate-400">·</span>
              <span className="text-2xs text-slate-400">{mockPatient.modelVersion}</span>
            </div>
          </div>
          <div className="alert-info mb-3">
            <Info className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Probabilities are estimated from simulated future rollouts. Click a condition card to filter rollouts in Layer B below.</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {futureConditions.map(fc => (
              <ConditionCard key={fc.id} fc={fc} selected={selectedCondition} onSelect={setSelectedCondition} />
            ))}
          </div>
        </div>

        {/* Layer B: Trajectory Explorer */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800">Trajectory Explorer</h2>
            <span className="text-2xs text-slate-400 italic">Showing rollouts for: {selectedCondition.condition}</span>
          </div>

          <div className="grid grid-cols-5 gap-3">
            {/* TTE Distribution */}
            <div className="col-span-2 section-card">
              <div className="section-header">
                <h3 className="section-title">TTE Distribution</h3>
                <span className="text-2xs text-slate-400 ml-auto">Target events only</span>
              </div>
              <div className="px-3 py-2">
                <div className="flex gap-4 mb-3 text-center">
                  <div>
                    <div className="text-lg font-bold tabular-nums text-red-600">{selectedCondition.positiveRollouts}</div>
                    <div className="text-2xs text-slate-400">positive</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold tabular-nums text-slate-500">{selectedCondition.totalRollouts - selectedCondition.positiveRollouts}</div>
                    <div className="text-2xs text-slate-400">negative</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold tabular-nums text-teal-600">{selectedCondition.medianTTE}</div>
                    <div className="text-2xs text-slate-400">med. TTE (mo)</div>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={100}>
                  <BarChart data={tteHistogram} margin={{ top: 0, right: 4, bottom: 0, left: -20 }}>
                    <XAxis dataKey="bin" tick={{ fontSize: 8, fill: '#94a3b8' }} interval={1} />
                    <YAxis tick={{ fontSize: 8, fill: '#94a3b8' }} />
                    <Tooltip
                      contentStyle={{ fontSize: 11, padding: '4px 8px' }}
                      formatter={(v) => [v, 'rollouts']}
                    />
                    <ReferenceLine x="12–15 mo" stroke="#0d9488" strokeDasharray="3 3" />
                    <Bar dataKey="count" fill="#0d9488" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
                <p className="text-2xs text-slate-400 mt-1">IQR: {selectedCondition.p25TTE}–{selectedCondition.p75TTE} months</p>
              </div>
            </div>

            {/* Pathway Clusters */}
            <div className="col-span-3 space-y-2">
              <div className="section-card">
                <div className="section-header">
                  <h3 className="section-title">Pathway Clusters</h3>
                  <span className="text-2xs text-slate-400 ml-auto">Among {selectedCondition.positiveRollouts} positive rollouts</span>
                </div>
                <div className="px-3 py-2 grid grid-cols-2 gap-2">
                  {pathwayClusters.map(c => (
                    <ClusterCard key={c.id} c={c} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Rollout List */}
          <div className="section-card overflow-hidden">
            <div className="section-header">
              <h3 className="section-title">Rollout List</h3>
              <div className="flex items-center gap-2 ml-auto">
                <label className="flex items-center gap-1 text-2xs text-slate-500 cursor-pointer">
                  <input type="checkbox" className="w-3 h-3" checked={filterPositive} onChange={e => setFilterPositive(e.target.checked)} />
                  Positive only
                </label>
                <select className="text-2xs border border-slate-200 rounded px-1.5 py-0.5 bg-white text-slate-600"
                  value={sortBy} onChange={e => setSortBy(e.target.value)}>
                  <option value="tte">Sort: TTE</option>
                  <option value="confidence">Sort: Confidence</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Rollout ID</th>
                    <th>Target event?</th>
                    <th>TTE</th>
                    <th>Cluster</th>
                    <th>Key precursors</th>
                    <th>Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRollouts.map(r => (
                    <RolloutRow key={r.id} r={r} onSelect={setSelectedRollout} selected={selectedRollout} />
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2 border-t border-slate-100 flex justify-between items-center">
              <span className="text-2xs text-slate-400">Showing {visibleRollouts.length} of {futureConditions[0].totalRollouts} rollouts</span>
              <button className="btn-secondary text-xs">View all</button>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Rollout detail */}
      <div className="w-72 bg-white border-l border-slate-200 flex flex-col flex-shrink-0 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-800">Rollout Detail</h3>
          <p className="text-2xs text-slate-400">{selectedRollout ? selectedRollout.id : 'Select a rollout to inspect'}</p>
        </div>

        {!selectedRollout ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <Activity className="w-8 h-8 text-slate-200 mb-2" />
            <p className="text-xs text-slate-400">Click any row in the Rollout List to inspect a simulated future trajectory here.</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Status */}
            <div className={`flex items-center gap-2 px-3 py-2 rounded border ${selectedRollout.positive ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
              {selectedRollout.positive
                ? <AlertTriangle className="w-4 h-4 text-red-500" />
                : <CheckCircle2 className="w-4 h-4 text-green-500" />
              }
              <div>
                <p className={`text-xs font-semibold ${selectedRollout.positive ? 'text-red-700' : 'text-green-700'}`}>
                  {selectedRollout.positive ? 'Target event present' : 'No target event'}
                </p>
                {selectedRollout.tte && <p className="text-2xs text-slate-500">TTE: {selectedRollout.tte} months</p>}
              </div>
            </div>

            {/* Key metrics */}
            <div className="space-y-1">
              {[
                ['Rollout ID', selectedRollout.id],
                ['Cluster', selectedRollout.cluster],
                ['Confidence', selectedRollout.confidence],
                ['Weight', selectedRollout.weight],
                ['TTE', selectedRollout.tte ? `${selectedRollout.tte} months` : 'N/A'],
              ].map(([l, v]) => (
                <div key={l} className="flex justify-between">
                  <span className="text-2xs text-slate-400">{l}</span>
                  <span className="text-2xs font-semibold text-slate-700">{v}</span>
                </div>
              ))}
            </div>

            {/* Precursor events */}
            <div>
              <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Key Precursor Events</p>
              <div className="space-y-1">
                {selectedRollout.precursors.map((p, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <ChevronRight className="w-3 h-3 text-slate-300" />
                    <span className="text-2xs text-slate-600">{p}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Simulated timeline (schematic) */}
            <div>
              <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Simulated Sequence</p>
              <div className="relative pl-3">
                <div className="absolute left-1 top-2 bottom-2 w-px bg-slate-200" />
                {[
                  { mo: 0, label: 'Anchor (observation cutoff)', type: 'anchor' },
                  ...(selectedRollout.positive ? [
                    { mo: 3, label: 'CT surveillance ordered', type: 'imaging' },
                    { mo: 6, label: 'GGO growth on CT', type: 'imaging' },
                    { mo: 9, label: 'PET-CT positive', type: 'procedure' },
                    { mo: Math.round(selectedRollout.tte), label: 'NSCLC confirmed (target event)', type: 'target' },
                  ] : [
                    { mo: 4, label: 'CT surveillance — stable', type: 'imaging' },
                    { mo: 12, label: 'Annual CT — no progression', type: 'imaging' },
                    { mo: 24, label: 'No target event observed', type: 'none' },
                  ]),
                ].map((ev, i) => (
                  <div key={i} className="flex items-start gap-2 mb-2.5">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-0.5 border-2 border-white ${
                      ev.type === 'anchor' ? 'bg-teal-500' :
                      ev.type === 'target' ? 'bg-red-500' :
                      ev.type === 'imaging' ? 'bg-blue-400' :
                      ev.type === 'procedure' ? 'bg-amber-400' : 'bg-slate-300'
                    }`} />
                    <div>
                      <p className={`text-2xs font-medium ${ev.type === 'target' ? 'text-red-700' : 'text-slate-700'}`}>{ev.label}</p>
                      <p className="text-2xs text-slate-400">+{ev.mo} months from anchor</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-1 pt-2 border-t border-slate-100">
              <button className="w-full text-left text-2xs text-teal-700 hover:underline">Open in Counterfactual Lab</button>
              <button className="w-full text-left text-2xs text-teal-700 hover:underline">Export rollout snapshot</button>
              <button className="w-full text-left text-2xs text-slate-500 hover:underline">View full token sequence (expert)</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
