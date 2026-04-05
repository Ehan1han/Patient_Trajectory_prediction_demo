import React, { useState } from 'react';
import {
  Search, User, X, ExternalLink, Bookmark
} from 'lucide-react';
import { mockPatient } from '../data/patientData';
import PatientSearch from '../pages/patient/PatientSearch';
import PatientDashboard from '../pages/patient/PatientDashboard';
import Timeline from '../pages/patient/ClinicalTimeline';

const PATIENT_TABS = [
  { id: 'search', label: 'Search' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'timeline', label: 'Timeline' },
];

function ProvenanceRibbon({ provenance }) {
  return (
    <div className="bg-teal-50 border-b border-teal-200 px-4 py-1.5 flex items-center gap-4 flex-wrap text-2xs">
      <span className="font-semibold text-teal-700 flex items-center gap-1">
        <ExternalLink className="w-3 h-3" />Opened from cohort:
      </span>
      {[
        ['Cohort', provenance.cohort],
        ['Scenario', provenance.scenario],
        ['Threshold', provenance.threshold],
        ['Target', provenance.targetCondition],
      ].map(([l, v]) => (
        <span key={l} className="text-teal-700">
          <span className="text-teal-500">{l}: </span>{v}
        </span>
      ))}
    </div>
  );
}

export default function PatientLayout({ tab, setTab, patient, setPatient }) {
  const hasPatient = !!patient;
  // Timeline mode: 'history' | rollout ID
  const [timelineMode, setTimelineMode] = useState('history');
  // Bookmarks
  const [bookmarks, setBookmarks] = useState([
    { id: 'PT-29481', label: 'High-risk — GGO + COPD', age: 67, simulated: false },
  ]);
  // Simulation result
  const [simulationResult, setSimulationResult] = useState(null);

  const handleSelectPatient = (p) => {
    setPatient(p);
    setSimulationResult(null);
    setTab('dashboard');
  };

  const handleViewTimeline = (mode) => {
    // mode = 'history' or a rollout ID like 'R-0001'
    setTimelineMode(mode);
    setTab('timeline');
  };

  const handleBackToDashboard = () => {
    setTab('dashboard');
  };

  const handleSimulate = (result) => {
    setSimulationResult(result);
    setTab('dashboard');
  };

  const handleBookmark = (p, isSimulated) => {
    const exists = bookmarks.some(b => b.id === p.id);
    if (!exists) {
      setBookmarks(prev => [...prev, {
        id: p.id,
        label: isSimulated ? `Simulated — ${p.id}` : `${p.id}`,
        age: p.age,
        simulated: isSimulated,
      }]);
    }
  };

  const renderTabContent = () => {
    switch (tab) {
      case 'search':
        return (
          <div className="h-full overflow-auto">
            <PatientSearch onSelectPatient={handleSelectPatient} bookmarks={bookmarks} />
          </div>
        );
      case 'dashboard':
        return (
          <div className="h-full overflow-auto">
            <PatientDashboard
              onViewTimeline={handleViewTimeline}
              onBookmark={handleBookmark}
              bookmarks={bookmarks}
              simulationResult={simulationResult}
            />
          </div>
        );
      case 'timeline':
        return (
          <Timeline
            mode={timelineMode}
            onBack={handleBackToDashboard}
            onSimulate={handleSimulate}
          />
        );
      default:
        return (
          <div className="h-full overflow-auto">
            <PatientSearch onSelectPatient={handleSelectPatient} bookmarks={bookmarks} />
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Provenance ribbon */}
      {hasPatient && <ProvenanceRibbon provenance={patient.cohortProvenance} />}

      {/* Tab bar */}
      <div className="bg-white border-b border-slate-200 px-4 flex items-center flex-shrink-0">
        <div className="flex items-center gap-1.5 mr-4 flex-shrink-0">
          <User className="w-4 h-4 text-teal-600" />
          <span className="text-xs font-semibold text-slate-600">Patient Audit Studio</span>
        </div>
        <div className="h-5 w-px bg-slate-200 mr-4 flex-shrink-0" />
        {PATIENT_TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 h-10 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              tab === t.id ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-200'
            } ${!hasPatient && t.id !== 'search' ? 'opacity-40 pointer-events-none' : ''}`}>
            {t.label}
          </button>
        ))}
        {hasPatient && (
          <div className="ml-auto flex items-center gap-2 py-2 border-l border-slate-200 pl-4">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded px-2 py-1">
              <div className="w-5 h-5 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-2xs font-bold flex-shrink-0">
                {patient.sex === 'Male' ? 'M' : 'F'}
              </div>
              <span className="text-xs font-semibold text-slate-700">{patient.id}</span>
              <span className="text-2xs text-slate-400">{patient.age}y · {patient.sex}</span>
            </div>
            <span className={`badge ${patient.riskPercentile >= 80 ? 'badge-red' : patient.riskPercentile >= 65 ? 'badge-amber' : 'badge-slate'}`}>
              {patient.riskPercentile}th pctile
            </span>
            <button onClick={() => { setPatient(null); setTab('search'); setSimulationResult(null); }} className="btn-ghost p-1"><X className="w-3.5 h-3.5" /></button>
          </div>
        )}
      </div>

      {/* Content */}
      <main className="flex-1 overflow-hidden">
        {renderTabContent()}
      </main>
    </div>
  );
}
