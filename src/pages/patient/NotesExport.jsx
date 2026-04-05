import React, { useState } from 'react';
import {
  FileText, Download, Clock, Bookmark, Copy, Plus, Trash2,
  ChevronRight, CheckCircle2, AlertTriangle, Printer, Share2
} from 'lucide-react';
import { mockPatient } from '../../data/patientData';

const SAVED_NOTES = [
  {
    id: 'n1',
    timestamp: '2026-03-28 14:32',
    author: 'Dr. J. Chen',
    type: 'audit',
    content: 'Reviewed patient trajectory. GGO growth pattern and rising CEA are consistent with high NSCLC risk. Model risk score aligns with clinical assessment. Flagged for trial screening committee review.',
  },
  {
    id: 'n2',
    timestamp: '2026-03-20 09:15',
    author: 'Dr. S. Patel',
    type: 'clinical',
    content: 'Counterfactual analysis: successful smoking cessation scenario shows 4.5 ppt reduction in NSCLC probability. Consider for counseling intensification.',
  },
  {
    id: 'n3',
    timestamp: '2026-03-15 16:48',
    author: 'System',
    type: 'system',
    content: 'Patient auto-flagged as high risk by ARTEMIS-RS v2.1. Risk score: 83rd percentile. Added to ARTEMIS-01 enriched cohort.',
  },
];

const EXPORT_OPTIONS = [
  { id: 'full', label: 'Full patient audit report', desc: 'Complete audit with timeline, trajectories, and counterfactual results', format: 'PDF' },
  { id: 'summary', label: 'Executive summary', desc: 'One-page summary of key risk findings and trajectory clusters', format: 'PDF' },
  { id: 'timeline', label: 'Clinical timeline export', desc: 'Structured timeline with all observed events', format: 'CSV / JSON' },
  { id: 'rollouts', label: 'Rollout data export', desc: 'Full rollout list with TTE, clusters, and confidence scores', format: 'CSV' },
  { id: 'counterfactual', label: 'Counterfactual comparison', desc: 'Before-vs-after comparison of mutation scenarios', format: 'PDF / CSV' },
  { id: 'snapshot', label: 'Presentation snapshot', desc: 'Polished slide-ready summary for clinical review', format: 'PPTX / PDF' },
];

const NOTE_TYPES = [
  { value: 'audit', label: 'Audit note', color: 'badge-blue' },
  { value: 'clinical', label: 'Clinical note', color: 'badge-green' },
  { value: 'flag', label: 'Flag / Alert', color: 'badge-amber' },
  { value: 'general', label: 'General', color: 'badge-slate' },
];

export default function NotesExport() {
  const [notes, setNotes] = useState(SAVED_NOTES);
  const [newNote, setNewNote] = useState('');
  const [newNoteType, setNewNoteType] = useState('audit');
  const [showAddNote, setShowAddNote] = useState(false);

  const addNote = () => {
    if (!newNote.trim()) return;
    setNotes([{
      id: `n${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      author: 'Dr. J. Chen',
      type: newNoteType,
      content: newNote.trim(),
    }, ...notes]);
    setNewNote('');
    setShowAddNote(false);
  };

  const deleteNote = (id) => setNotes(notes.filter(n => n.id !== id));

  return (
    <div className="p-4 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {/* Left: Notes */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Audit Notes</h2>
              <p className="text-2xs text-slate-400">Attach notes to this patient's audit record. Notes are saved with the patient context.</p>
            </div>
            <button onClick={() => setShowAddNote(!showAddNote)} className="btn-primary text-xs">
              <Plus className="w-3 h-3" />Add note
            </button>
          </div>

          {showAddNote && (
            <div className="section-card border-teal-200">
              <div className="px-4 py-3 space-y-2.5">
                <div className="flex items-center gap-2">
                  <select value={newNoteType} onChange={e => setNewNoteType(e.target.value)}
                    className="text-xs border border-slate-200 rounded px-2 py-1 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-400">
                    {NOTE_TYPES.map(nt => (
                      <option key={nt.value} value={nt.value}>{nt.label}</option>
                    ))}
                  </select>
                  <span className="text-2xs text-slate-400">·</span>
                  <span className="text-2xs text-slate-400">Patient {mockPatient.id}</span>
                </div>
                <textarea
                  value={newNote} onChange={e => setNewNote(e.target.value)}
                  rows={3}
                  placeholder="Enter audit note..."
                  className="w-full text-xs border border-slate-200 rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-400 resize-none"
                />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setShowAddNote(false)} className="btn-secondary text-xs">Cancel</button>
                  <button onClick={addNote} className="btn-primary text-xs">Save note</button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {notes.map(note => {
              const typeInfo = NOTE_TYPES.find(t => t.value === note.type) || NOTE_TYPES[3];
              return (
                <div key={note.id} className="section-card group">
                  <div className="px-4 py-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`badge ${typeInfo.color} text-2xs`}>{typeInfo.label}</span>
                        <span className="text-2xs text-slate-400">{note.author}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-2xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />{note.timestamp}
                        </span>
                        {note.type !== 'system' && (
                          <button onClick={() => deleteNote(note.id)}
                            className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-300 hover:text-red-500 transition-all">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{note.content}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Export */}
        <div className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">Export & Share</h2>
            <p className="text-2xs text-slate-400">Generate audit reports and data exports for this patient.</p>
          </div>

          {/* Patient context summary */}
          <div className="section-card bg-slate-50/50">
            <div className="px-4 py-3">
              <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Export context</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  ['Patient', mockPatient.id],
                  ['MRN', mockPatient.mrn],
                  ['Model', mockPatient.modelVersion],
                  ['Target', mockPatient.targetCondition],
                  ['Horizon', mockPatient.horizon],
                  ['Data recency', mockPatient.dataRecency],
                ].map(([l, v]) => (
                  <div key={l}>
                    <p className="text-2xs text-slate-400">{l}</p>
                    <p className="text-2xs font-semibold text-slate-700">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Export options */}
          <div className="space-y-2">
            {EXPORT_OPTIONS.map(opt => (
              <div key={opt.id} className="section-card hover:border-teal-200 transition-colors cursor-pointer group">
                <div className="px-4 py-3 flex items-center justify-between">
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 bg-slate-100 rounded text-slate-500 group-hover:bg-teal-50 group-hover:text-teal-600 transition-colors">
                      {opt.id === 'snapshot' ? <Printer className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700">{opt.label}</p>
                      <p className="text-2xs text-slate-400">{opt.desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="badge badge-slate text-2xs">{opt.format}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-teal-500 transition-colors" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div className="section-card">
            <div className="section-header">
              <h3 className="section-title">Quick Actions</h3>
            </div>
            <div className="px-4 py-3 space-y-1.5">
              {[
                { icon: Copy, label: 'Copy patient summary to clipboard' },
                { icon: Share2, label: 'Share audit link (read-only)' },
                { icon: Bookmark, label: 'Bookmark patient for later' },
                { icon: Printer, label: 'Print-friendly view' },
              ].map(({ icon: Icon, label }) => (
                <button key={label} className="w-full flex items-center gap-2 text-left text-xs text-slate-600 hover:text-teal-700 hover:bg-teal-50 px-2 py-1.5 rounded transition-colors">
                  <Icon className="w-3.5 h-3.5 flex-shrink-0" />{label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
