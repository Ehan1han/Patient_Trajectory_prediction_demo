import React, { useState } from 'react';
import { endpoints } from '../data/mockData';
import { TrendingUp, AlertTriangle, CheckCircle2, XCircle, Info, Pin } from 'lucide-react';

function FeasibilityTag({ ep }) {
  if (ep.caution && ep.caution.includes('Very low')) return <span className="badge badge-red flex items-center gap-1"><XCircle className="w-3 h-3" /> At Risk</span>;
  if (ep.caution) return <span className="badge badge-amber flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Caution</span>;
  return <span className="badge badge-green flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Feasible</span>;
}

function ConfidenceDot({ level }) {
  const map = { High: 'bg-emerald-400', Moderate: 'bg-amber-400', Low: 'bg-red-400' };
  return (
    <div className="flex items-center gap-1">
      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${map[level]}`} />
      <span className="text-2xs text-slate-500">{level}</span>
    </div>
  );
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

function EndpointCard({ ep, pinned }) {
  const tagMap = { primary: 'tag-primary', secondary: 'tag-secondary', exploratory: 'tag-exploratory' };
  return (
    <div className={`section-card ${ep.caution && ep.caution.includes('Very low') ? 'border-red-200' : ep.caution ? 'border-amber-200' : ''} ${pinned ? 'ring-2 ring-brand-300' : ''}`}>
      {pinned && (
        <div className="px-3 py-1 bg-brand-50 border-b border-brand-100 flex items-center gap-1">
          <Pin className="w-3 h-3 text-brand-600" />
          <span className="text-2xs font-semibold text-brand-700">Primary Endpoint (Pinned)</span>
        </div>
      )}
      <div className="p-3">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-xs font-semibold text-slate-800">{ep.name}</h4>
              <span className={tagMap[ep.tag]}>{ep.tag}</span>
              <span className="badge badge-slate">{ep.type}</span>
            </div>
            <p className="text-2xs text-slate-500 mt-0.5">{ep.description}</p>
          </div>
          <div className="ml-3 flex-shrink-0">
            <FeasibilityTag ep={ep} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-x-4 gap-y-2 mt-2">
          <div>
            <p className="text-2xs text-slate-400">Event Rate</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-xs font-semibold tabular-nums text-slate-400">{ep.baselineEventRate}%</span>
              <span className="text-2xs text-slate-300">→</span>
              <span className="text-xs font-bold tabular-nums text-brand-600">{ep.enrichedEventRate}%</span>
              {ep.enrichmentImpact && (
                <TrendingUp className="w-3 h-3 text-emerald-500" />
              )}
            </div>
          </div>
          <div>
            <p className="text-2xs text-slate-400">Median Readout</p>
            <p className="text-xs font-semibold tabular-nums text-slate-700 mt-0.5">{ep.medianTimeToReadout} months</p>
          </div>
          <div>
            <p className="text-2xs text-slate-400">Ascertainment</p>
            <ConfidenceDot level={ep.ascertainmentConfidence} />
          </div>
          <div>
            <p className="text-2xs text-slate-400 mb-0.5">Data Completeness</p>
            <CompletenessMeter value={ep.dataCompleteness} />
          </div>
          <div>
            <p className="text-2xs text-slate-400">Sample Size</p>
            <p className="text-2xs font-medium text-slate-700 mt-0.5">{ep.ssImplication}</p>
          </div>
          <div>
            <p className="text-2xs text-slate-400">Follow-up Burden</p>
            <p className="text-2xs font-medium text-slate-700 mt-0.5">{ep.followUpBurden}</p>
          </div>
        </div>

        {ep.caution && (
          <div className="mt-2 alert-warning">
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            <span>{ep.caution}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function EndpointFeasibility() {
  const [selected, setSelected] = useState('ep1');

  return (
    <div className="p-4 space-y-4">
      {/* Primary endpoint pinned */}
      <EndpointCard ep={endpoints[0]} pinned />

      {/* Card grid */}
      <div className="grid grid-cols-2 gap-3">
        {endpoints.slice(1).map(ep => (
          <EndpointCard key={ep.id} ep={ep} />
        ))}
      </div>

      {/* Comparison table */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Endpoint Comparison Table</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Endpoint</th>
                <th>Tag</th>
                <th>Baseline ER</th>
                <th>Enriched ER</th>
                <th>Uplift</th>
                <th>Readout (mo)</th>
                <th>Ascertainment</th>
                <th>Completeness</th>
                <th>Feasibility</th>
              </tr>
            </thead>
            <tbody>
              {endpoints.map(ep => (
                <tr key={ep.id} className={ep.id === 'ep1' ? 'bg-brand-50/30' : ''}>
                  <td className="font-medium text-slate-800 max-w-48 truncate">{ep.name}</td>
                  <td><span className={ep.tag === 'primary' ? 'tag-primary' : ep.tag === 'secondary' ? 'tag-secondary' : 'tag-exploratory'}>{ep.tag}</span></td>
                  <td className="tabular-nums">{ep.baselineEventRate}%</td>
                  <td className="tabular-nums font-semibold text-brand-700">{ep.enrichedEventRate}%</td>
                  <td className="tabular-nums text-emerald-600 font-semibold">
                    +{((ep.enrichedEventRate / ep.baselineEventRate - 1) * 100).toFixed(0)}%
                  </td>
                  <td className="tabular-nums">{ep.medianTimeToReadout}</td>
                  <td><ConfidenceDot level={ep.ascertainmentConfidence} /></td>
                  <td className="w-28"><CompletenessMeter value={ep.dataCompleteness} /></td>
                  <td><FeasibilityTag ep={ep} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Endpoint ranking strip */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Endpoint Ranking by Enrichment Impact</h3>
          <span className="text-xs text-slate-400">Ranked by event-rate uplift at 65th percentile threshold</span>
        </div>
        <div className="px-4 py-3 flex items-center gap-3">
          {[...endpoints]
            .sort((a, b) => (b.enrichedEventRate / b.baselineEventRate) - (a.enrichedEventRate / a.baselineEventRate))
            .map((ep, i) => (
              <div key={ep.id} className={`flex-1 bg-slate-50 border rounded-md p-2 text-center ${i === 0 ? 'border-brand-200 bg-brand-50' : 'border-slate-200'}`}>
                <div className="text-lg font-bold tabular-nums text-brand-600">
                  +{((ep.enrichedEventRate / ep.baselineEventRate - 1) * 100).toFixed(0)}%
                </div>
                <div className="text-2xs text-slate-500 truncate mt-0.5">{ep.name.split(' ').slice(0, 3).join(' ')}…</div>
                <div className={`text-2xs font-semibold mt-0.5 ${i === 0 ? 'text-brand-600' : 'text-slate-400'}`}>#{i + 1}</div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
