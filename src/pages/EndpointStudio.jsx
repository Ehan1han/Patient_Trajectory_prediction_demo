import React, { useState } from 'react';
import { endpoints } from '../data/mockData';
import {
  TrendingUp, AlertTriangle, CheckCircle2, XCircle, Info,
  Pin, Plus, Sparkles, Edit3, ChevronDown, ChevronRight
} from 'lucide-react';

const tagMap = { primary: 'tag-primary', secondary: 'tag-secondary', exploratory: 'tag-exploratory' };

function FeasibilityTag({ ep }) {
  if (ep.caution && ep.caution.includes('Very low')) return <span className="badge badge-red flex items-center gap-0.5 w-fit"><XCircle className="w-2.5 h-2.5" />At Risk</span>;
  if (ep.caution) return <span className="badge badge-amber flex items-center gap-0.5 w-fit"><AlertTriangle className="w-2.5 h-2.5" />Caution</span>;
  return <span className="badge badge-green flex items-center gap-0.5 w-fit"><CheckCircle2 className="w-2.5 h-2.5" />Feasible</span>;
}

function ConfidenceDot({ level }) {
  const map = { High: 'bg-emerald-400', Moderate: 'bg-amber-400', Low: 'bg-red-400' };
  return <div className="flex items-center gap-1"><div className={`w-2 h-2 rounded-full ${map[level]}`} /><span className="text-2xs text-slate-500">{level}</span></div>;
}

function CompletenessMeter({ value }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${value >= 85 ? 'bg-emerald-400' : value >= 70 ? 'bg-amber-400' : 'bg-red-400'}`} style={{ width: `${value}%` }} />
      </div>
      <span className="text-2xs tabular-nums text-slate-500 w-7">{value}%</span>
    </div>
  );
}

function RecommendedCard({ ep, selected, onSelect }) {
  return (
    <div
      onClick={() => onSelect(ep.id)}
      className={`border rounded-lg p-3 cursor-pointer transition-all ${selected ? 'border-brand-400 ring-2 ring-brand-200 bg-brand-50/20' : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-slate-50'} ${!ep.recommended ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start justify-between mb-1.5">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={tagMap[ep.tag]}>{ep.tag}</span>
            {ep.recommended && <span className="badge bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-0.5 text-2xs"><Sparkles className="w-2.5 h-2.5" />Recommended</span>}
          </div>
          <h4 className="text-xs font-semibold text-slate-800 mt-1 leading-snug">{ep.name}</h4>
        </div>
        <FeasibilityTag ep={ep} />
      </div>

      <p className="text-2xs text-slate-500 mb-2 leading-relaxed">{ep.description}</p>

      {ep.recommended && ep.whyRecommended && (
        <div className="bg-amber-50 border border-amber-100 rounded px-2 py-1 mb-2">
          <p className="text-2xs text-amber-700 leading-relaxed"><span className="font-semibold">Why recommended: </span>{ep.whyRecommended}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-x-3 gap-y-1">
        <div>
          <p className="text-2xs text-slate-400">Event rate (enriched)</p>
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold tabular-nums text-brand-600">{ep.enrichedEventRate}%</span>
            {ep.enrichmentImpact && <TrendingUp className="w-3 h-3 text-emerald-500" />}
          </div>
        </div>
        <div>
          <p className="text-2xs text-slate-400">Median readout</p>
          <p className="text-xs font-semibold tabular-nums text-slate-700">{ep.medianTimeToReadout} mo</p>
        </div>
        <div>
          <p className="text-2xs text-slate-400 mb-0.5">Completeness</p>
          <CompletenessMeter value={ep.dataCompleteness} />
        </div>
        <div>
          <p className="text-2xs text-slate-400">Ascertainment</p>
          <ConfidenceDot level={ep.ascertainmentConfidence} />
        </div>
      </div>

      {ep.caution && (
        <div className="mt-2 alert-warning py-1">
          <AlertTriangle className="w-3 h-3 flex-shrink-0" />
          <span className="text-2xs">{ep.caution}</span>
        </div>
      )}
    </div>
  );
}

function CustomEndpointBuilder() {
  return (
    <div className="section-card">
      <div className="section-header">
        <h3 className="section-title flex items-center gap-1.5"><Plus className="w-3.5 h-3.5" />Custom Endpoint</h3>
      </div>
      <div className="p-3 space-y-2">
        {[
          { label: 'Endpoint name', placeholder: 'e.g. NSCLC incidence within 36 months' },
          { label: 'Clinical interpretation', placeholder: 'What does this outcome mean clinically?' },
          { label: 'Ascertainment source', placeholder: 'e.g. Pathology, Claims, EHR' },
          { label: 'Confidence note', placeholder: 'Any caveats about measurement?' },
        ].map(f => (
          <div key={f.label}>
            <label className="text-2xs font-medium text-slate-500 mb-0.5 block">{f.label}</label>
            <input type="text" placeholder={f.placeholder}
              className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-400 text-slate-700" />
          </div>
        ))}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-2xs font-medium text-slate-500 mb-0.5 block">Role</label>
            <select className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white text-slate-700">
              <option>Primary</option><option>Secondary</option><option>Exploratory</option>
            </select>
          </div>
          <div>
            <label className="text-2xs font-medium text-slate-500 mb-0.5 block">Horizon</label>
            <select className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white text-slate-700">
              <option>12 months</option><option>24 months</option><option>36 months</option><option>60 months</option>
            </select>
          </div>
          <div>
            <label className="text-2xs font-medium text-slate-500 mb-0.5 block">Framing</label>
            <select className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white text-slate-700">
              <option>Incidence rate</option><option>Time-to-event</option><option>Proportion</option>
            </select>
          </div>
          <div>
            <label className="text-2xs font-medium text-slate-500 mb-0.5 block">Data source</label>
            <select className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white text-slate-700">
              <option>Structured EHR</option><option>Claims</option><option>Note-derived (NLP)</option><option>Mixed</option>
            </select>
          </div>
        </div>
        <button className="btn-primary w-full justify-center mt-1">Add Endpoint</button>
      </div>
    </div>
  );
}

export default function EndpointStudio() {
  const [selected, setSelected] = useState('ep1');
  const selectedEp = endpoints.find(e => e.id === selected);

  return (
    <div className="p-4 space-y-4">
      {/* Intent strip */}
      <div className="section-card border-brand-200 bg-brand-50/20">
        <div className="px-4 py-3 flex items-center gap-4">
          <div className="flex-1">
            <p className="text-2xs text-slate-400 font-medium uppercase tracking-wide">Endpoint Intent Prompt</p>
            <input
              type="text"
              className="mt-1 w-full text-xs border border-brand-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-brand-400"
              defaultValue="Show that early LDCT screening detects NSCLC earlier and at higher stage I/II proportion in enriched high-risk patients within 36 months"
            />
          </div>
          <div className="flex-shrink-0">
            <button className="btn-primary text-xs"><Sparkles className="w-3 h-3" />Get Recommendations</button>
          </div>
          <div className="flex items-center gap-4 flex-shrink-0 border-l border-brand-200 pl-4 text-xs">
            <div><p className="text-2xs text-slate-400">Study type</p><p className="font-semibold text-slate-700">Early Diagnosis</p></div>
            <div><p className="text-2xs text-slate-400">Cohort mode</p><p className="font-semibold text-slate-700">Hybrid</p></div>
            <div><p className="text-2xs text-slate-400">Horizon</p><p className="font-semibold text-slate-700">36 months</p></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Left: Recommended cards */}
        <div className="col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">Endpoint Candidates</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">{endpoints.filter(e => e.recommended).length} recommended · {endpoints.length} total</span>
            </div>
          </div>

          {/* Primary pinned */}
          <div className="border-2 border-brand-300 rounded-lg">
            <div className="px-3 py-1.5 bg-brand-50 border-b border-brand-200 rounded-t-lg flex items-center gap-1.5">
              <Pin className="w-3 h-3 text-brand-600" />
              <span className="text-2xs font-semibold text-brand-700">Primary Endpoint (Pinned)</span>
            </div>
            <div className="p-3">
              <RecommendedCard ep={endpoints[0]} selected={selected === 'ep1'} onSelect={setSelected} />
            </div>
          </div>

          {/* Other candidates grid */}
          <div className="grid grid-cols-2 gap-3">
            {endpoints.slice(1).map(ep => (
              <RecommendedCard key={ep.id} ep={ep} selected={selected === ep.id} onSelect={setSelected} />
            ))}
          </div>
        </div>

        {/* Right: Detail panel + custom builder */}
        <div className="space-y-3">
          {selectedEp && (
            <div className="section-card">
              <div className="section-header">
                <h3 className="section-title">Endpoint Detail</h3>
                <span className={tagMap[selectedEp.tag]}>{selectedEp.tag}</span>
              </div>
              <div className="p-3 space-y-3">
                <div>
                  <h4 className="text-xs font-semibold text-slate-800 mb-0.5">{selectedEp.name}</h4>
                  <p className="text-2xs text-slate-500 leading-relaxed">{selectedEp.description}</p>
                </div>
                <div className="space-y-1">
                  {[
                    ['Event rate (baseline)', `${selectedEp.baselineEventRate}%`],
                    ['Event rate (enriched)', `${selectedEp.enrichedEventRate}%`],
                    ['Uplift', `+${((selectedEp.enrichedEventRate / selectedEp.baselineEventRate - 1) * 100).toFixed(0)}%`],
                    ['Median readout', `${selectedEp.medianTimeToReadout} months`],
                    ['Follow-up burden', selectedEp.followUpBurden],
                    ['Operational practicality', selectedEp.operationalPracticality],
                  ].map(([l, v]) => (
                    <div key={l} className="flex justify-between py-1 border-b border-slate-100 last:border-0">
                      <span className="text-2xs text-slate-500">{l}</span>
                      <span className="text-2xs font-semibold text-slate-800 tabular-nums">{v}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-2xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Rationale</p>
                  <p className="text-2xs text-slate-600 leading-relaxed">{selectedEp.rationale}</p>
                </div>
                {selectedEp.recommended && selectedEp.whyRecommended && (
                  <div className="alert-success">
                    <CheckCircle2 className="w-3 h-3 flex-shrink-0 mt-0.5" />
                    <span>{selectedEp.whyRecommended}</span>
                  </div>
                )}
                {selectedEp.caution && (
                  <div className="alert-warning">
                    <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                    <span>{selectedEp.caution}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <CustomEndpointBuilder />
        </div>
      </div>

      {/* Comparison table */}
      <div className="section-card">
        <div className="section-header">
          <h3 className="section-title">Full Endpoint Comparison</h3>
          <span className="text-xs text-slate-400">All candidates at 65th percentile threshold</span>
        </div>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Endpoint</th>
                <th>Role</th>
                <th>Baseline ER</th>
                <th>Enriched ER</th>
                <th>Uplift</th>
                <th>Readout</th>
                <th>Ascertainment</th>
                <th>Completeness</th>
                <th>Practicality</th>
                <th>Feasibility</th>
              </tr>
            </thead>
            <tbody>
              {endpoints.map(ep => (
                <tr key={ep.id}
                  className={`cursor-pointer ${selected === ep.id ? 'bg-brand-50/40' : ''} ${ep.id === 'ep1' ? 'font-medium' : ''}`}
                  onClick={() => setSelected(ep.id)}>
                  <td className="text-slate-800 max-w-44 truncate">{ep.name}</td>
                  <td><span className={tagMap[ep.tag]}>{ep.tag}</span></td>
                  <td className="tabular-nums">{ep.baselineEventRate}%</td>
                  <td className="tabular-nums font-semibold text-brand-700">{ep.enrichedEventRate}%</td>
                  <td className="tabular-nums text-emerald-600 font-semibold">+{((ep.enrichedEventRate / ep.baselineEventRate - 1) * 100).toFixed(0)}%</td>
                  <td className="tabular-nums">{ep.medianTimeToReadout} mo</td>
                  <td><ConfidenceDot level={ep.ascertainmentConfidence} /></td>
                  <td className="w-24"><CompletenessMeter value={ep.dataCompleteness} /></td>
                  <td>
                    <span className={`badge ${ep.operationalPracticality === 'High' ? 'badge-green' : ep.operationalPracticality === 'Moderate' ? 'badge-amber' : 'badge-red'}`}>
                      {ep.operationalPracticality}
                    </span>
                  </td>
                  <td><FeasibilityTag ep={ep} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
