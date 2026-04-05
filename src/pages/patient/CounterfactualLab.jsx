import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Legend
} from 'recharts';
import {
  Plus, Minus, RefreshCw, Play, AlertTriangle, ChevronDown, ChevronRight,
  Info, Copy, Sliders, Code, ArrowRight, TrendingUp, TrendingDown
} from 'lucide-react';
import { counterfactualResults, counterfactualMutations, futureConditions, mockPatient } from '../../data/patientData';

const EDIT_TYPES = [
  { id: 'add_dx', label: 'Add diagnosis', icon: Plus, color: '#3370e8' },
  { id: 'remove_dx', label: 'Remove diagnosis', icon: Minus, color: '#dc2626' },
  { id: 'add_med', label: 'Add medication', icon: Plus, color: '#059669' },
  { id: 'stop_med', label: 'Discontinue medication', icon: Minus, color: '#f59e0b' },
  { id: 'add_imaging', label: 'Add imaging finding', icon: Plus, color: '#7c3aed' },
  { id: 'add_lab', label: 'Add abnormal lab', icon: Plus, color: '#0891b2' },
  { id: 'add_proc', label: 'Add procedure', icon: Plus, color: '#64748b' },
  { id: 'add_admit', label: 'Add hospitalization', icon: Plus, color: '#dc2626' },
];

const QUICK_MUTATIONS = [
  { label: 'Successful smoking cessation at anchor', category: 'Medication', effect: 'Reduces NSCLC risk' },
  { label: 'Add LDCT screening 6 months prior', category: 'Imaging', effect: 'Earlier detection pathway' },
  { label: 'Remove COPD from history', category: 'Diagnosis', effect: 'Removes major risk factor' },
  { label: 'Normalize CEA at 24 months', category: 'Lab', effect: 'Lower surveillance escalation' },
];

const comparisonData = futureConditions.slice(0, 4).map(fc => ({
  name: fc.condition.split(' ').slice(0, 3).join(' '),
  reference: fc.probability,
  mutated: +(fc.probability * (0.5 + Math.random() * 0.7)).toFixed(1),
}));

function MutationChip({ mutation, onRemove }) {
  const typeInfo = EDIT_TYPES.find(t => t.id.includes(mutation.type)) || EDIT_TYPES[0];
  return (
    <div className="flex items-start gap-2 p-2 bg-white border border-slate-200 rounded group">
      <div style={{ backgroundColor: (mutation.type === 'remove' ? '#dc262620' : '#3370e820'), color: mutation.type === 'remove' ? '#dc2626' : '#3370e8' }}
        className="p-1 rounded flex-shrink-0 mt-0.5">
        {mutation.type === 'remove' ? <Minus className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-slate-700 leading-tight">{mutation.label}</p>
        <p className="text-2xs text-slate-400">{mutation.category} · {mutation.timing}</p>
      </div>
      <button onClick={() => onRemove(mutation.id)} className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-300 hover:text-slate-600 transition-opacity">
        <Minus className="w-3 h-3" />
      </button>
    </div>
  );
}

function DeltaChip({ delta, label }) {
  const up = delta > 0;
  return (
    <div className={`flex items-center gap-1 px-2 py-1 rounded border text-xs font-semibold ${up ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'}`}>
      {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
      {up ? '+' : ''}{delta} {label}
    </div>
  );
}

export default function CounterfactualLab() {
  const [mode, setMode] = useState('clinical'); // 'clinical' | 'token'
  const [mutations, setMutations] = useState(counterfactualMutations);
  const [simulated, setSimulated] = useState(false);
  const [activeEditType, setActiveEditType] = useState(null);
  const [anchorPoint, setAnchorPoint] = useState('2026-03-01');
  const [mutationPoint, setMutationPoint] = useState('2025-09-01');
  const [addingMutation, setAddingMutation] = useState(false);

  const removeMutation = (id) => setMutations(m => m.filter(x => x.id !== id));
  const runSim = () => setSimulated(true);
  const reset = () => { setSimulated(false); setMutations(counterfactualMutations); };

  const { reference, mutated } = counterfactualResults;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Top controls */}
      <div className="flex-shrink-0 bg-white border-b border-slate-200 px-4 py-2.5 flex items-center gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div>
            <label className="text-2xs text-slate-400 block mb-0.5">Anchor point</label>
            <input type="date" value={anchorPoint} onChange={e => setAnchorPoint(e.target.value)}
              className="text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-teal-400" />
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0 mt-3" />
          <div>
            <label className="text-2xs text-slate-400 block mb-0.5">Mutation start</label>
            <input type="date" value={mutationPoint} onChange={e => setMutationPoint(e.target.value)}
              className="text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-teal-400" />
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <div>
            <label className="text-2xs text-slate-400 block mb-0.5">Edit mode</label>
            <div className="flex rounded border border-slate-200 overflow-hidden">
              <button onClick={() => setMode('clinical')}
                className={`px-2 py-1 text-2xs font-medium transition-colors ${mode === 'clinical' ? 'bg-teal-600 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}>
                <Sliders className="w-3 h-3 inline mr-1" />Clinical
              </button>
              <button onClick={() => setMode('token')}
                className={`px-2 py-1 text-2xs font-medium transition-colors ${mode === 'token' ? 'bg-slate-700 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}>
                <Code className="w-3 h-3 inline mr-1" />Token (expert)
              </button>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={reset} className="btn-secondary text-xs"><RefreshCw className="w-3 h-3" />Reset</button>
          <button onClick={() => {}} className="btn-secondary text-xs"><Copy className="w-3 h-3" />Duplicate</button>
          <button onClick={runSim}
            className="px-4 py-2 bg-teal-600 text-white text-xs font-semibold rounded hover:bg-teal-700 transition-colors flex items-center gap-1.5">
            <Play className="w-3 h-3" />Run simulation
          </button>
        </div>
      </div>

      {mode === 'token' && (
        <div className="flex-shrink-0 px-4 py-2 bg-slate-800 text-slate-300 flex items-center gap-2 text-2xs">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
          <span className="font-semibold text-amber-300">Expert mode:</span>
          <span>Direct token editing. Changes may produce unstable or uninterpretable simulations. Use with caution.</span>
        </div>
      )}

      {/* Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Reference */}
        <div className="w-64 flex-shrink-0 border-r border-slate-200 overflow-y-auto bg-slate-50/50">
          <div className="px-3 py-2.5 border-b border-slate-200 bg-white">
            <p className="text-2xs font-semibold text-slate-500 uppercase tracking-wide">Reference trajectory</p>
            <p className="text-xs font-semibold text-slate-800">Observed history only</p>
          </div>
          <div className="p-3 space-y-2">
            {/* Historical summary */}
            <div className="section-card">
              <div className="section-header">
                <h3 className="section-title">Historical anchor</h3>
              </div>
              <div className="px-3 py-2 space-y-1.5">
                {[
                  ['COPD (moderate)', '2018-04'],
                  ['CAD — stent', '2020-08'],
                  ['CEA trending up', '2022-09'],
                  ['GGO on CT (9mm)', '2024-04'],
                  ['PFTs declined', '2024-02'],
                ].map(([ev, d]) => (
                  <div key={ev} className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-400 flex-shrink-0" />
                    <div>
                      <p className="text-2xs font-medium text-slate-700 leading-tight">{ev}</p>
                      <p className="text-2xs text-slate-400">{d}</p>
                    </div>
                  </div>
                ))}
                <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-slate-100">
                  <div className="w-1.5 h-1.5 rounded-full bg-teal-500 flex-shrink-0" />
                  <p className="text-2xs font-semibold text-teal-700">Anchor: {anchorPoint}</p>
                </div>
              </div>
            </div>

            {/* Reference outcomes (if simulated) */}
            {simulated && (
              <div className="section-card border-slate-300">
                <div className="section-header">
                  <h3 className="section-title text-slate-500">Reference outcomes</h3>
                </div>
                <div className="px-3 py-2 space-y-1">
                  <div className="text-center py-1">
                    <div className="text-xl font-bold tabular-nums text-slate-700">{reference.probability}%</div>
                    <div className="text-2xs text-slate-400">NSCLC probability</div>
                  </div>
                  <div className="flex justify-between text-2xs">
                    <span className="text-slate-400">Median TTE</span>
                    <span className="font-semibold text-slate-700">{reference.medianTTE} mo</span>
                  </div>
                  <div className="flex justify-between text-2xs">
                    <span className="text-slate-400">Positive rollouts</span>
                    <span className="font-semibold text-slate-700">{reference.positiveRollouts} / 1500</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Mutation editor */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {mode === 'clinical' ? (
            <>
              {/* Mutation editor header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-slate-800">Clinical Edit Mode</h2>
                  <p className="text-2xs text-slate-400">Edit clinically meaningful events from mutation point onward. Changes are applied to the right panel.</p>
                </div>
                <button onClick={() => setAddingMutation(!addingMutation)} className="btn-primary text-xs">
                  <Plus className="w-3 h-3" />Add event
                </button>
              </div>

              {/* Add mutation panel */}
              {addingMutation && (
                <div className="section-card border-teal-200">
                  <div className="section-header bg-teal-50 border-teal-100">
                    <h3 className="section-title">Add clinical event</h3>
                    <button onClick={() => setAddingMutation(false)} className="ml-auto text-slate-400 hover:text-slate-600">
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="px-4 py-3 space-y-3">
                    <div className="grid grid-cols-4 gap-2">
                      {EDIT_TYPES.map(et => (
                        <button key={et.id} onClick={() => setActiveEditType(et.id)}
                          style={activeEditType === et.id ? { borderColor: et.color, backgroundColor: et.color + '15' } : {}}
                          className={`flex items-center gap-1.5 px-2 py-1.5 border rounded text-2xs font-medium transition-colors hover:border-slate-300 ${activeEditType === et.id ? '' : 'border-slate-200 text-slate-600'}`}>
                          <et.icon className="w-3 h-3" style={{ color: et.color }} />
                          {et.label}
                        </button>
                      ))}
                    </div>

                    {/* Quick mutations */}
                    <div>
                      <p className="text-2xs text-slate-400 mb-1.5">Quick mutations</p>
                      <div className="space-y-1.5">
                        {QUICK_MUTATIONS.map((qm, i) => (
                          <button key={i}
                            onClick={() => {
                              setMutations(m => [...m, { id: `m${Date.now()}`, type: 'add', category: qm.category, label: `Add: ${qm.label}`, detail: qm.effect, timing: 'Mutation point' }]);
                              setAddingMutation(false);
                            }}
                            className="w-full text-left flex items-start gap-2 p-2 border border-slate-100 rounded hover:border-teal-200 hover:bg-teal-50/30 transition-colors">
                            <Plus className="w-3 h-3 text-teal-500 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="text-xs font-medium text-slate-700">{qm.label}</p>
                              <p className="text-2xs text-slate-400">{qm.category} · {qm.effect}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Current mutations */}
              <div>
                <p className="text-xs font-semibold text-slate-600 mb-2">Applied mutations ({mutations.length})</p>
                {mutations.length === 0 ? (
                  <div className="text-center py-6 border border-dashed border-slate-200 rounded text-slate-400 text-xs">
                    No mutations applied. Add events above.
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {mutations.map(m => (
                      <MutationChip key={m.id} mutation={m} onRemove={removeMutation} />
                    ))}
                  </div>
                )}
              </div>

              {!simulated && (
                <div className="alert-info">
                  <Info className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Apply mutations above, then click <strong>Run simulation</strong> to generate counterfactual outcomes.</span>
                </div>
              )}

              {/* Comparison results */}
              {simulated && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-800">Counterfactual Results</h2>
                    <span className="badge badge-blue text-2xs">{mutations.length} mutations applied</span>
                  </div>

                  {/* Delta strip */}
                  <div className="section-card border-teal-200">
                    <div className="px-4 py-3">
                      <div className="grid grid-cols-4 gap-4 mb-3">
                        <div className="text-center">
                          <div className="text-2xs text-slate-400 mb-0.5">Target probability</div>
                          <div className="flex items-center justify-center gap-2">
                            <span className="text-sm font-bold tabular-nums text-slate-500">{reference.probability}%</span>
                            <ArrowRight className="w-3 h-3 text-slate-300" />
                            <span className="text-sm font-bold tabular-nums text-green-600">{mutated.probability}%</span>
                          </div>
                          <DeltaChip delta={mutated.delta} label="ppts" />
                        </div>
                        <div className="text-center">
                          <div className="text-2xs text-slate-400 mb-0.5">Median TTE</div>
                          <div className="flex items-center justify-center gap-2">
                            <span className="text-sm font-bold tabular-nums text-slate-500">{reference.medianTTE} mo</span>
                            <ArrowRight className="w-3 h-3 text-slate-300" />
                            <span className="text-sm font-bold tabular-nums text-green-600">{mutated.medianTTE} mo</span>
                          </div>
                          <DeltaChip delta={mutated.deltaTTE} label="months" />
                        </div>
                        <div className="text-center">
                          <div className="text-2xs text-slate-400 mb-0.5">Positive rollouts</div>
                          <div className="flex items-center justify-center gap-2">
                            <span className="text-sm font-bold tabular-nums text-slate-500">{reference.positiveRollouts}</span>
                            <ArrowRight className="w-3 h-3 text-slate-300" />
                            <span className="text-sm font-bold tabular-nums text-green-600">{mutated.positiveRollouts}</span>
                          </div>
                        </div>
                        <div>
                          <div className="text-2xs text-slate-400 mb-1">Newly elevated risks</div>
                          {mutated.newlyElevated.map(r => (
                            <p key={r} className="text-2xs text-red-600 font-medium">{r}</p>
                          ))}
                        </div>
                      </div>

                      {/* Risks reduced */}
                      <div className="pt-2 border-t border-slate-100">
                        <p className="text-2xs text-slate-400 mb-1">Risks reduced after mutation</p>
                        <div className="flex gap-2 flex-wrap">
                          {mutated.reduced.map(r => (
                            <span key={r} className="badge badge-green text-2xs">{r}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Paired bar chart */}
                  <div className="section-card">
                    <div className="section-header">
                      <h3 className="section-title">Outcome comparison — reference vs mutated</h3>
                    </div>
                    <div className="px-4 py-3">
                      <ResponsiveContainer width="100%" height={180}>
                        <BarChart data={comparisonData} margin={{ top: 0, right: 0, bottom: 30, left: 0 }}>
                          <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#94a3b8' }} angle={-20} textAnchor="end" interval={0} />
                          <YAxis tick={{ fontSize: 9, fill: '#94a3b8' }} tickFormatter={v => `${v}%`} />
                          <Tooltip formatter={(v) => [`${v}%`]} contentStyle={{ fontSize: 11 }} />
                          <Legend wrapperStyle={{ fontSize: 10 }} />
                          <Bar dataKey="reference" name="Reference" fill="#94a3b8" radius={[2, 2, 0, 0]} />
                          <Bar dataKey="mutated" name="Mutated" fill="#0d9488" radius={[2, 2, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Token edit mode */
            <div className="space-y-3">
              <div className="alert-warning">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold">Expert-only mode</p>
                  <p>Direct token editing may produce unstable or uninterpretable model outputs. Changes are not validated for clinical coherence.</p>
                </div>
              </div>
              <div className="section-card">
                <div className="section-header">
                  <h3 className="section-title font-mono">Token sequence editor</h3>
                  <span className="badge badge-amber ml-auto text-2xs">Expert mode</span>
                </div>
                <div className="p-4">
                  <div className="bg-slate-900 rounded p-3 font-mono text-xs text-slate-300 space-y-1 min-h-48">
                    <div className="text-slate-500"># Patient token sequence (truncated)</div>
                    <div><span className="text-blue-400">AGE</span>=67 <span className="text-blue-400">SEX</span>=M <span className="text-blue-400">RACE</span>=WNH</div>
                    <div><span className="text-green-400">DX</span>:I10:2015-09 <span className="text-green-400">DX</span>:J44.1:2018-04</div>
                    <div><span className="text-green-400">DX</span>:E11.9:2019-06 <span className="text-green-400">DX</span>:I25.10:2020-08</div>
                    <div><span className="text-purple-400">MED</span>:tiotropium:2018-05 <span className="text-purple-400">MED</span>:metformin:2019-07</div>
                    <div><span className="text-amber-400">IMG</span>:CT_chest:6mm_GGO:2022-10</div>
                    <div><span className="text-amber-400">IMG</span>:CT_chest:9mm_GGO:2024-04</div>
                    <div><span className="text-red-400">LAB</span>:CEA:3.8:2021-06 <span className="text-red-400">LAB</span>:CEA:4.6:2022-09</div>
                    <div className="text-teal-400 border-t border-slate-700 pt-1 mt-1"># === ANCHOR: 2026-03-01 === #</div>
                    <div className="text-slate-500"># Insert tokens below this line to mutate future...</div>
                    <div className="mt-2 border border-slate-600 rounded p-1.5 text-slate-400 bg-slate-800 cursor-text min-h-8" contentEditable suppressContentEditableWarning>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button className="btn-secondary text-xs">Insert token</button>
                    <button className="btn-secondary text-xs">Delete token</button>
                    <button className="btn-secondary text-xs">View diff</button>
                    <button onClick={runSim} className="btn-primary text-xs ml-auto"><Play className="w-3 h-3" />Run</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Mutated trajectory */}
        <div className="w-64 flex-shrink-0 border-l border-slate-200 overflow-y-auto bg-violet-50/30">
          <div className="px-3 py-2.5 border-b border-slate-200 bg-white">
            <p className="text-2xs font-semibold text-violet-600 uppercase tracking-wide">Mutated trajectory</p>
            <p className="text-xs font-semibold text-slate-800">{mutations.length} mutations applied</p>
          </div>
          <div className="p-3 space-y-2">
            {mutations.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <Sliders className="w-6 h-6 mx-auto mb-2 opacity-30" />
                <p className="text-2xs">Add mutations in the center panel</p>
              </div>
            ) : (
              <>
                <div className="section-card border-violet-200">
                  <div className="section-header bg-violet-50 border-violet-100">
                    <h3 className="section-title text-violet-700">Mutated events</h3>
                  </div>
                  <div className="px-3 py-2 space-y-2">
                    {/* Historical anchor (same) */}
                    {[
                      ['COPD (moderate)', '2018-04', true],
                      ['CAD — stent', '2020-08', true],
                      ['CEA trending up', '2022-09', true],
                      ['GGO on CT (9mm)', '2024-04', true],
                    ].map(([ev, d, historical]) => (
                      <div key={ev} className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 flex-shrink-0" />
                        <div>
                          <p className="text-2xs font-medium text-slate-500 leading-tight">{ev}</p>
                          <p className="text-2xs text-slate-400">{d} (unchanged)</p>
                        </div>
                      </div>
                    ))}
                    <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100">
                      <div className="w-1.5 h-1.5 rounded-full bg-teal-500 flex-shrink-0" />
                      <p className="text-2xs font-semibold text-teal-700">Anchor: {anchorPoint}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-violet-500 flex-shrink-0" />
                      <p className="text-2xs font-semibold text-violet-700">Mutation start: {mutationPoint}</p>
                    </div>
                    {/* Mutations */}
                    {mutations.map(m => (
                      <div key={m.id} className="flex items-start gap-1.5">
                        <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1 ${m.type === 'remove' ? 'bg-red-400' : 'bg-green-400'}`} />
                        <div>
                          <p className="text-2xs font-medium text-slate-700 leading-tight">{m.label}</p>
                          <p className="text-2xs text-slate-400">{m.category} · {m.timing}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {simulated && (
                  <div className="section-card border-violet-300">
                    <div className="section-header bg-violet-50 border-violet-100">
                      <h3 className="section-title text-violet-700">Mutated outcomes</h3>
                    </div>
                    <div className="px-3 py-2 space-y-1">
                      <div className="text-center py-1">
                        <div className="text-xl font-bold tabular-nums text-green-600">{mutated.probability}%</div>
                        <div className="text-2xs text-slate-400">NSCLC probability</div>
                        <DeltaChip delta={mutated.delta} label="ppts" />
                      </div>
                      <div className="flex justify-between text-2xs">
                        <span className="text-slate-400">Median TTE</span>
                        <span className="font-semibold text-green-600">{mutated.medianTTE} mo</span>
                      </div>
                      <div className="flex justify-between text-2xs">
                        <span className="text-slate-400">Positive rollouts</span>
                        <span className="font-semibold text-slate-700">{mutated.positiveRollouts} / 1500</span>
                      </div>
                    </div>
                  </div>
                )}

                {!simulated && (
                  <div className="text-center py-4">
                    <p className="text-2xs text-slate-400 mb-2">Click Run simulation to generate counterfactual outcomes</p>
                    <button onClick={runSim} className="btn-primary text-xs"><Play className="w-3 h-3" />Run simulation</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
