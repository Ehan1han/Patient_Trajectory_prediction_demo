import React, { useState } from 'react';
import { Search, Star, Clock, Filter, ChevronRight, User, AlertTriangle, Info } from 'lucide-react';
import { cohortPatients, mockPatient } from '../../data/patientData';

const RECENT = [
  { id: 'PT-29481', age: 67, sex: 'M', site: 'Memorial Cancer Center', riskScore: 83 },
  { id: 'PT-18832', age: 71, sex: 'F', site: 'Pacific Medical Institute', riskScore: 79 },
  { id: 'PT-44120', age: 63, sex: 'M', site: 'Midwest Oncology Network', riskScore: 76 },
];

function PatientRow({ p, onOpen }) {
  return (
    <tr className="cursor-pointer hover:bg-slate-50 group" onClick={() => onOpen(p)}>
      <td className="font-mono font-semibold text-teal-700">{p.id}</td>
      <td className="tabular-nums">{p.age}</td>
      <td>{p.sex === 'M' ? 'Male' : 'Female'}</td>
      <td>
        <div className="flex items-center gap-1.5">
          <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-teal-500 rounded-full" style={{ width: `${p.riskScore}%` }} />
          </div>
          <span className={`text-xs font-bold tabular-nums ${p.riskScore >= 80 ? 'text-red-600' : p.riskScore >= 65 ? 'text-amber-600' : 'text-slate-600'}`}>
            {p.riskScore}th
          </span>
        </div>
      </td>
      <td className="font-medium text-slate-700">{p.topEvent}</td>
      <td className="tabular-nums">{p.medTTE} mo</td>
      <td>
        <span className={`badge ${p.uncertainty === 'High' ? 'badge-amber' : p.uncertainty === 'Low' ? 'badge-green' : 'badge-slate'}`}>
          {p.uncertainty}
        </span>
      </td>
      <td>
        <button onClick={e => { e.stopPropagation(); onOpen(p); }}
          className="btn-primary text-xs py-0.5 px-2 opacity-0 group-hover:opacity-100 transition-opacity">
          Open <ChevronRight className="w-3 h-3" />
        </button>
      </td>
    </tr>
  );
}

export default function PatientSearch({ onSelectPatient, bookmarks = [] }) {
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [found, setFound] = useState(null);

  const handleSearch = () => {
    if (query.toLowerCase().includes('pt-29481') || query === 'MRN-884-2197' || query === '29481') {
      setFound(mockPatient);
    } else if (query.trim()) {
      setFound(null);
    }
    setSearched(true);
  };

  return (
    <div className="p-4 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {/* Left: Global Search */}
        <div className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-800 mb-0.5">Patient Search</h2>
            <p className="text-2xs text-slate-400">Search by patient ID, MRN, or demographic criteria.</p>
          </div>

          {/* Search bar */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text" value={query} onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder="Patient ID (PT-XXXXX) or MRN…"
                className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-teal-400 focus:border-teal-400"
              />
            </div>
            <button onClick={handleSearch} className="px-4 py-2 bg-teal-600 text-white text-sm font-semibold rounded-md hover:bg-teal-700 transition-colors">
              Search
            </button>
          </div>

          {/* Quick chips */}
          <div>
            <p className="text-2xs text-slate-400 mb-1.5">Quick access</p>
            <div className="flex flex-wrap gap-1.5">
              {['High-risk only', 'Forecast available', 'NSCLC target', 'Enrolled sites'].map(chip => (
                <button key={chip} className="px-2 py-1 text-2xs border border-slate-200 rounded text-slate-500 hover:border-teal-300 hover:text-teal-700 hover:bg-teal-50 transition-colors">
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Search result */}
          {searched && !found && query.trim() && (
            <div className="section-card border-amber-200">
              <div className="px-4 py-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-slate-700">Patient not found</p>
                  <p className="text-xs text-slate-400">No record matching "{query}" in the current dataset. Try PT-29481 for a demo.</p>
                </div>
              </div>
            </div>
          )}

          {found && (
            <div className="section-card border-teal-200 bg-teal-50/20">
              <div className="px-4 py-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Patient found</p>
                  <button onClick={() => onSelectPatient(found)} className="btn-primary text-xs bg-teal-600 hover:bg-teal-700">
                    Open in Studio <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    ['Patient ID', found.id],
                    ['MRN', found.mrn],
                    ['Age / Sex', `${found.age} · ${found.sex}`],
                    ['Site', found.site.split(' ').slice(0,2).join(' ')],
                    ['Risk score', `${found.riskPercentile}th pctile`],
                    ['Forecast', `Available (${found.modelVersion})`],
                  ].map(([l, v]) => (
                    <div key={l}>
                      <p className="text-2xs text-slate-400">{l}</p>
                      <p className="text-xs font-semibold text-slate-800">{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Recent patients */}
          <div className="section-card">
            <div className="section-header">
              <h3 className="section-title flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />Recent Patients</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {RECENT.map(p => (
                <button key={p.id} onClick={() => p.id === 'PT-29481' && onSelectPatient(mockPatient)}
                  className="w-full flex items-center justify-between px-4 py-2 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-2xs font-bold">{p.sex}</div>
                    <div className="text-left">
                      <p className="text-xs font-semibold text-teal-700">{p.id}</p>
                      <p className="text-2xs text-slate-400">{p.age}y · {p.site.split(' ')[0]}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`badge ${p.riskScore >= 80 ? 'badge-red' : 'badge-amber'}`}>{p.riskScore}th pctile</span>
                    <ChevronRight className="w-3 h-3 text-slate-300" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Bookmarked */}
          <div className="section-card">
            <div className="section-header">
              <h3 className="section-title flex items-center gap-1.5"><Star className="w-3.5 h-3.5 text-amber-400" />Bookmarked</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {bookmarks.length === 0 ? (
                <div className="px-4 py-3 text-2xs text-slate-400 italic">No bookmarked patients yet.</div>
              ) : (
                bookmarks.map(p => (
                  <button key={p.id} onClick={() => p.id.includes('PT-29481') ? onSelectPatient(mockPatient) : null}
                    className="w-full flex items-center justify-between px-4 py-2 hover:bg-slate-50 text-left">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-semibold text-teal-700">{p.id}</p>
                        {p.simulated && (
                          <span className="badge bg-purple-50 text-purple-700 border border-purple-200 text-2xs">Simulated</span>
                        )}
                      </div>
                      <p className="text-2xs text-slate-400 italic">{p.label}</p>
                    </div>
                    <ChevronRight className="w-3 h-3 text-slate-300" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: From Cohort */}
        <div className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-800 mb-0.5">From Cohort</h2>
            <p className="text-2xs text-slate-400">Select from patients in your active Trial Enrichment Workspace cohort.</p>
          </div>

          {/* Cohort selector */}
          <div className="flex items-center gap-2">
            <select className="flex-1 text-xs border border-slate-200 rounded px-2 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-400">
              <option>ARTEMIS-01 · Base case — 65th pctile · N=31,450</option>
              <option>ARTEMIS-01 · 75th pctile sensitivity · N=18,200</option>
            </select>
            <button className="btn-secondary text-xs">
              <Filter className="w-3 h-3" /> Filter
            </button>
          </div>

          <div className="alert-info">
            <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            <span>Showing enriched patients from the active scenario (N=31,450). Sorted by risk score descending. Click any row to open in Patient Audit Studio.</span>
          </div>

          {/* Patient table */}
          <div className="section-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Patient ID</th>
                    <th>Age</th>
                    <th>Sex</th>
                    <th>Risk Score</th>
                    <th>Top Event</th>
                    <th>Median TTE</th>
                    <th>Uncertainty</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {cohortPatients.map(p => (
                    <PatientRow key={p.id} p={p} onOpen={() => p.id === 'PT-29481' ? onSelectPatient(mockPatient) : null} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-between items-center text-2xs text-slate-400">
            <span>Showing 8 of 31,450 enriched patients</span>
            <div className="flex gap-2">
              <button className="btn-secondary text-xs">Export shortlist</button>
              <button className="btn-secondary text-xs">Queue for review</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
