import React, { useState } from 'react';
import {
  LayoutDashboard, Lightbulb, Layers, Activity, Sliders, Users,
  Scale, ChevronRight, ChevronDown,
  Download, Play, CheckCircle2, Clock, Bell, AlertTriangle, X, User
} from 'lucide-react';

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'intent', label: 'Study Intent', icon: Lightbulb },
  {
    id: 'cohort', label: 'Cohort Builder', icon: Layers,
    children: [
      { id: 'cohort-draft', label: 'Prompt Draft' },
      { id: 'cohort-rules', label: 'Rules' },
      { id: 'cohort-risk', label: 'Future Risk' },
      { id: 'cohort-hybrid', label: 'Hybrid' },
    ],
  },
  { id: 'endpoints', label: 'Endpoint Studio', icon: Activity },
  { id: 'threshold', label: 'Threshold Tuning', icon: Sliders },
  { id: 'cohortprofile', label: 'Cohort Profile', icon: Users },
  { id: 'representativeness', label: 'Representativeness', icon: Scale },
];

export default function Layout({ page, setPage, children, drawerContent, setDrawerContent, workspace, setWorkspace }) {
  const [running, setRunning] = useState(false);
  const [cohortOpen, setCohortOpen] = useState(
    ['cohort-draft', 'cohort-rules', 'cohort-risk', 'cohort-hybrid'].includes(page)
  );

  const handleRun = () => {
    setRunning(true);
    setTimeout(() => setRunning(false), 2200);
  };

  const isPatientWorkspace = workspace === 'patient';

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50">
      {/* Top Header */}
      <header className="h-11 bg-white border-b border-slate-200 flex items-center gap-3 px-4 flex-shrink-0 z-20">
        <div className="flex items-center gap-2 mr-3">
          <div className="w-6 h-6 rounded bg-brand-600 flex items-center justify-center flex-shrink-0">
            <Activity className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-semibold text-slate-900 text-sm tracking-tight whitespace-nowrap">ARTEMIS</span>
        </div>
        <div className="h-5 w-px bg-slate-200 flex-shrink-0" />

        {/* Workspace toggle */}
        <div className="flex rounded-md border border-slate-200 overflow-hidden flex-shrink-0">
          <button
            onClick={() => setWorkspace('cohort')}
            className={`px-3 py-1 text-xs font-medium transition-colors flex items-center gap-1.5 ${
              !isPatientWorkspace ? 'bg-brand-600 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-3 h-3" />Trial Enrichment
          </button>
          <button
            onClick={() => setWorkspace('patient')}
            className={`px-3 py-1 text-xs font-medium transition-colors flex items-center gap-1.5 ${
              isPatientWorkspace ? 'bg-teal-600 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'
            }`}
          >
            <User className="w-3 h-3" />Patient Audit
          </button>
        </div>

        <div className="h-5 w-px bg-slate-200 flex-shrink-0" />
        {/* Study selector */}
        <button className="flex items-center gap-1.5 text-xs font-medium hover:bg-slate-50 px-2 py-1 rounded border border-slate-200 whitespace-nowrap">
          <span className="text-brand-600 font-semibold">ARTEMIS-01</span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>
        {/* Scenario selector */}
        <button className="flex items-center gap-1.5 text-xs text-slate-500 hover:bg-slate-50 px-2 py-1 rounded border border-slate-200 whitespace-nowrap">
          Base case — 65th pctile
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>
        {/* Cohort mode pill */}
        <span className="badge bg-teal-50 text-teal-700 border border-teal-200 whitespace-nowrap">Hybrid mode</span>

        <div className="flex-1" />

        {/* Warnings */}
        <button className="relative btn-ghost p-1.5">
          <Bell className="w-4 h-4 text-amber-500" />
          <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-amber-400 rounded-full" />
        </button>

        {/* Save status */}
        <div className="flex items-center gap-1 text-xs text-emerald-600 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Saved</span>
        </div>
        <div className="h-5 w-px bg-slate-200 flex-shrink-0" />
        <button className="btn-secondary text-xs py-1 px-2.5 whitespace-nowrap">
          <Download className="w-3 h-3" />
          Export
        </button>
        <button
          onClick={handleRun}
          className={`btn-primary text-xs py-1 px-2.5 whitespace-nowrap ${running ? 'opacity-75' : ''}`}
        >
          {running ? (
            <><Clock className="w-3 h-3 animate-spin" />Running…</>
          ) : (
            <><Play className="w-3 h-3" />Run Analysis</>
          )}
        </button>
        <div className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-semibold ml-1 cursor-pointer flex-shrink-0">
          JC
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Nav — only shown in cohort workspace */}
        {!isPatientWorkspace && (
          <nav className="w-44 bg-white border-r border-slate-200 flex flex-col py-3 flex-shrink-0 overflow-y-auto">
            <div className="px-3 mb-2">
              <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Navigation</p>
            </div>
            {NAV.map(item => {
              const Icon = item.icon;
              if (item.children) {
                const childActive = item.children.some(c => c.id === page);
                const parentActive = page === item.id || childActive;
                return (
                  <div key={item.id}>
                    <button
                      onClick={() => {
                        setCohortOpen(!cohortOpen);
                        if (!cohortOpen) setPage('cohort-draft');
                      }}
                      className={`nav-item mx-2 w-[calc(100%-16px)] text-left ${parentActive ? 'nav-item-active' : 'nav-item-inactive'}`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span className="text-xs flex-1">{item.label}</span>
                      {cohortOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                    </button>
                    {cohortOpen && (
                      <div className="ml-4 mt-0.5 mb-1 border-l border-slate-200 pl-2 space-y-0.5">
                        {item.children.map(child => (
                          <button
                            key={child.id}
                            onClick={() => setPage(child.id)}
                            className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors ${page === child.id ? 'text-brand-700 font-semibold bg-brand-50' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
                          >
                            {child.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setPage(item.id)}
                  className={`nav-item mx-2 text-left ${active ? 'nav-item-active' : 'nav-item-inactive'}`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="text-xs">{item.label}</span>
                </button>
              );
            })}

            <div className="flex-1" />
            <div className="mx-2 mt-3 p-2 bg-slate-50 border border-slate-200 rounded-md space-y-0.5">
              <p className="text-2xs text-slate-500 font-medium">ARTEMIS-RS v2.1</p>
              <p className="text-2xs text-slate-400">Data: 2026-03-01</p>
              <p className="text-2xs text-slate-400">Source N=142,800</p>
            </div>
          </nav>
        )}

        {/* Main canvas */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>

        {/* Right Drawer — only shown in cohort workspace */}
        {!isPatientWorkspace && drawerContent && (
          <aside className="w-72 bg-white border-l border-slate-200 flex flex-col flex-shrink-0 overflow-y-auto">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
              <span className="text-sm font-semibold text-slate-700">Details</span>
              <button onClick={() => setDrawerContent(null)} className="btn-ghost p-1">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-4 flex-1">{drawerContent}</div>
          </aside>
        )}
      </div>
    </div>
  );
}

export function DrawerSection({ title, children }) {
  return (
    <div className="mb-4">
      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">{title}</h4>
      {children}
    </div>
  );
}

export function MetricRow({ label, value, highlight }) {
  return (
    <div className="flex justify-between items-center py-1 border-b border-slate-100 last:border-0">
      <span className="text-xs text-slate-500">{label}</span>
      <span className={`text-xs font-semibold tabular-nums ${highlight ? 'text-brand-700' : 'text-slate-800'}`}>{value}</span>
    </div>
  );
}
