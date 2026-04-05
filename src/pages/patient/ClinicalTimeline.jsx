import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  ZoomIn, ZoomOut, ChevronDown, ChevronRight, X, ArrowLeft,
  AlertTriangle, Info, Activity, Calendar, Pill, FlaskConical,
  Scan, FileText, Brain, Edit3, Plus, Trash2, MapPin, Play, Sparkles
} from 'lucide-react';
import {
  mockPatient, timelineEvents,
  rolloutTimelines, defaultPositiveRolloutTimeline, defaultNegativeRolloutTimeline, rollouts
} from '../../data/patientData';

/* ─── Constants ──────────────────────────────────────────────────────────── */

const LANES = [
  { id: 'diagnoses', label: 'Disease codes', color: '#e5867a', icon: Activity },
  { id: 'medications', label: 'Medication', color: '#7bc67e', icon: Pill },
  { id: 'labs', label: 'Labs', color: '#7c3aed', icon: FlaskConical },
  { id: 'imaging', label: 'Imaging', color: '#f0a050', icon: Scan },
  { id: 'procedures', label: 'Procedures', color: '#8aaee0', icon: Calendar },
  { id: 'encounters', label: 'Billing (claims)', color: '#1e3a5f', icon: FileText },
  { id: 'phenotypes', label: 'NLP / Streaming', color: '#e5867a', icon: Brain },
];

const ANCHOR_REL = 62; // March 2026 relative to Jan 2020
const HISTORY_START = -52; // 2015-09
const FUTURE_END = 62 + 40; // 40 months past anchor
const LANE_HEIGHT = 48;
const LANE_HEIGHT_COLLAPSED = 16;
const LABEL_WIDTH = 130;
const MIN_BAR_PX = 8; // minimum bar width in px

function relToX(rel, totalWidth) {
  return ((rel - HISTORY_START) / (FUTURE_END - HISTORY_START)) * totalWidth;
}

function xToRel(x, totalWidth) {
  return Math.round((x / totalWidth) * (FUTURE_END - HISTORY_START) + HISTORY_START);
}

/* ─── Event detail popover ───────────────────────────────────────────────── */

function EventPopover({ event, position, onClose, editMode, onDelete, onEdit, isFuture, isEdited }) {
  const lane = LANES.find(l => l.id === event.lane);
  const Icon = lane?.icon || Activity;
  const endRel = event.rel + (event.dur || 1);

  return (
    <div
      className="absolute z-50 bg-white border border-slate-200 rounded-lg shadow-xl w-72"
      style={{
        left: Math.min(position.x, window.innerWidth - 320),
        top: position.y + 16,
      }}
    >
      <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div style={{ backgroundColor: (lane?.color || '#94a3b8') + '20', color: lane?.color }} className="p-1 rounded">
            <Icon className="w-3.5 h-3.5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-800">{event.label}</p>
            <p className="text-2xs text-slate-400">{event.date}{event.dur > 1 ? ` — ${event.dur} mo duration` : ''}</p>
          </div>
        </div>
        <button onClick={onClose} className="btn-ghost p-0.5"><X className="w-3 h-3" /></button>
      </div>
      <div className="px-3 py-2">
        <div className="bg-slate-50 border border-slate-200 rounded p-2 mb-2">
          <p className="text-xs text-slate-700 leading-relaxed">{event.detail}</p>
        </div>
        {event.code && <span className="badge badge-slate font-mono text-2xs mb-2 inline-block">{event.code}</span>}
        {isFuture && (
          <div className="flex items-center gap-1 text-2xs text-purple-600 mb-2">
            <Sparkles className="w-3 h-3" /> Simulated future event
          </div>
        )}
        {isEdited && (
          <div className="flex items-center gap-1 text-2xs text-orange-600 mb-2">
            <Edit3 className="w-3 h-3" /> User-edited event
          </div>
        )}
        {editMode && (
          <div className="flex gap-1.5 pt-2 border-t border-slate-100">
            <button onClick={() => onEdit(event)} className="btn-secondary text-2xs flex-1">
              <Edit3 className="w-3 h-3" /> Edit
            </button>
            <button onClick={() => onDelete(event.id)} className="btn-secondary text-2xs text-red-600 border-red-200 hover:bg-red-50 flex-1">
              <Trash2 className="w-3 h-3" /> Remove
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Add Event Modal ────────────────────────────────────────────────────── */

function AddEventModal({ relMonth, onAdd, onCancel }) {
  const [label, setLabel] = useState('');
  const [lane, setLane] = useState('diagnoses');
  const [detail, setDetail] = useState('');
  const [duration, setDuration] = useState(2);

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl w-96 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-800">Add Event at Month {relMonth > ANCHOR_REL ? `+${relMonth - ANCHOR_REL}` : relMonth}</h3>
          <button onClick={onCancel} className="btn-ghost p-1"><X className="w-3.5 h-3.5" /></button>
        </div>
        <div className="p-4 space-y-3">
          <div>
            <label className="text-2xs font-medium text-slate-600 block mb-1">Event Label</label>
            <input value={label} onChange={e => setLabel(e.target.value)}
              className="w-full text-sm border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-teal-400"
              placeholder="e.g., LDCT screening baseline" />
          </div>
          <div>
            <label className="text-2xs font-medium text-slate-600 block mb-1">Category</label>
            <select value={lane} onChange={e => setLane(e.target.value)}
              className="w-full text-sm border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-teal-400">
              {LANES.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-2xs font-medium text-slate-600 block mb-1">Duration (months)</label>
            <input type="number" min={1} max={60} value={duration} onChange={e => setDuration(+e.target.value)}
              className="w-full text-sm border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-teal-400" />
          </div>
          <div>
            <label className="text-2xs font-medium text-slate-600 block mb-1">Detail</label>
            <textarea value={detail} onChange={e => setDetail(e.target.value)} rows={2}
              className="w-full text-sm border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-teal-400"
              placeholder="Clinical detail..." />
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={onCancel} className="btn-secondary text-xs flex-1">Cancel</button>
            <button
              onClick={() => label && onAdd({ id: `user-${Date.now()}`, type: lane, label, lane, detail: detail || label, rel: relMonth, dur: duration, date: `Month ${relMonth}`, userAdded: true })}
              className="btn-primary text-xs flex-1 bg-teal-600 hover:bg-teal-700" disabled={!label}
            >
              <Plus className="w-3 h-3" /> Add Event
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── MAIN TIMELINE COMPONENT ────────────────────────────────────────────── */

export default function Timeline({ mode, onBack, onSimulate }) {
  // mode = 'history' | rollout ID (e.g. 'R-0001')
  const isHistory = mode === 'history';
  const rolloutId = isHistory ? null : mode;
  const rollout = rolloutId ? rollouts.find(r => r.id === rolloutId) : null;

  // Get rollout future events
  const getRolloutEvents = () => {
    if (!rolloutId) return [];
    if (rolloutTimelines[rolloutId]) return rolloutTimelines[rolloutId];
    if (rollout?.positive) return defaultPositiveRolloutTimeline;
    return defaultNegativeRolloutTimeline;
  };

  const futureEvents = getRolloutEvents().map(e => ({
    ...e,
    rel: ANCHOR_REL + e.relFromAnchor,
    isFuture: true,
  }));

  // State
  const [collapsedLanes, setCollapsedLanes] = useState({});
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [popoverPos, setPopoverPos] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [editMode, setEditMode] = useState(false);
  const [userEvents, setUserEvents] = useState([]);
  const [deletedIds, setDeletedIds] = useState(new Set());
  const [addingAt, setAddingAt] = useState(null);
  const [newAnchor, setNewAnchor] = useState(null);
  const [simulating, setSimulating] = useState(false);

  // Drag scroll
  const scrollRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, scrollLeft: 0 });

  const totalWidth = Math.max(1400, 1400 * zoom);

  // All events to display
  const allEvents = [
    ...timelineEvents.filter(e => !deletedIds.has(e.id)),
    ...futureEvents.filter(e => !deletedIds.has(e.id)),
    ...userEvents,
  ];

  const handleMouseDown = (e) => {
    if (e.target.closest('button') || e.target.closest('[data-no-drag]')) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX, scrollLeft: scrollRef.current?.scrollLeft || 0 });
  };

  const handleMouseMove = useCallback((e) => {
    if (!isDragging || !scrollRef.current) return;
    const dx = e.clientX - dragStart.x;
    scrollRef.current.scrollLeft = dragStart.scrollLeft - dx;
  }, [isDragging, dragStart]);

  const handleMouseUp = () => setIsDragging(false);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove]);

  const handleEventClick = (event, e) => {
    setSelectedEvent(event);
    const rect = e.currentTarget.getBoundingClientRect();
    setPopoverPos({ x: rect.left, y: rect.bottom });
  };

  const handleLaneClick = (laneId, e) => {
    if (!editMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left + (scrollRef.current?.scrollLeft || 0);
    const relMonth = xToRel(x, totalWidth);
    setAddingAt(relMonth);
  };

  const handleAddEvent = (event) => {
    setUserEvents(prev => [...prev, event]);
    setAddingAt(null);
  };

  const handleDeleteEvent = (id) => {
    setDeletedIds(prev => new Set([...prev, id]));
    setUserEvents(prev => prev.filter(e => e.id !== id));
    setSelectedEvent(null);
  };

  const handleSetNewAnchor = (rel) => {
    setNewAnchor(rel);
  };

  const handleSimulate = () => {
    setSimulating(true);
    setTimeout(() => {
      setSimulating(false);
      onSimulate({
        editsCount: userEvents.length + deletedIds.size,
        newAnchor: newAnchor ? `Month ${newAnchor}` : null,
      });
    }, 1800);
  };

  const toggleLane = (id) => setCollapsedLanes(prev => ({ ...prev, [id]: !prev[id] }));

  const editsCount = userEvents.length + deletedIds.size;
  const anchorX = relToX(ANCHOR_REL, totalWidth);
  const newAnchorX = newAnchor ? relToX(newAnchor, totalWidth) : null;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Simulate loading overlay */}
      {simulating && (
        <div className="absolute inset-0 z-50 bg-white/80 flex flex-col items-center justify-center">
          <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm font-semibold text-slate-700">Running simulation…</p>
          <p className="text-xs text-slate-400 mt-1">Generating new rollouts from modified timeline</p>
        </div>
      )}

      {/* Top bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="btn-ghost text-xs">
            <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
          </button>
          <div className="h-5 w-px bg-slate-200" />
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">
              {isHistory ? 'Patient History' : `Rollout ${rolloutId}`}
            </span>
            {!isHistory && rollout && (
              <>
                <span className={`badge text-2xs ${rollout.positive ? 'badge-red' : 'badge-green'}`}>
                  {rollout.positive ? 'Target event' : 'No event'}
                </span>
                {rollout.tte && <span className="text-2xs text-slate-400">TTE: {rollout.tte} mo</span>}
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {editsCount > 0 && (
            <span className="badge bg-orange-50 text-orange-700 border border-orange-200">
              {editsCount} edit{editsCount > 1 ? 's' : ''}
            </span>
          )}
          <button
            onClick={() => setEditMode(!editMode)}
            className={`btn-secondary text-xs ${editMode ? 'bg-orange-50 border-orange-300 text-orange-700' : ''}`}
          >
            <Edit3 className="w-3 h-3" /> {editMode ? 'Editing' : 'Edit Mode'}
          </button>
          <div className="h-5 w-px bg-slate-200" />
          <button onClick={() => setZoom(z => Math.min(z + 0.3, 3))} className="btn-secondary text-xs p-1.5"><ZoomIn className="w-3.5 h-3.5" /></button>
          <button onClick={() => setZoom(z => Math.max(z - 0.3, 0.5))} className="btn-secondary text-xs p-1.5"><ZoomOut className="w-3.5 h-3.5" /></button>
          <span className="text-2xs text-slate-400 w-8">{Math.round(zoom * 100)}%</span>
          {editMode && editsCount > 0 && (
            <>
              <div className="h-5 w-px bg-slate-200" />
              <button onClick={handleSimulate} className="btn-primary text-xs bg-teal-600 hover:bg-teal-700">
                <Play className="w-3 h-3" /> Simulate
              </button>
            </>
          )}
        </div>
      </div>

      {/* Edit mode instructions */}
      {editMode && (
        <div className="bg-orange-50 border-b border-orange-200 px-4 py-2 flex items-center gap-2 text-xs text-orange-800 flex-shrink-0">
          <Edit3 className="w-3.5 h-3.5 flex-shrink-0" />
          <span><strong>Edit Mode:</strong> Click on a lane to add events. Click existing bars to edit or remove. Click below the timeline to set a new simulation anchor.</span>
        </div>
      )}

      {/* Timeline canvas */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-x-auto overflow-y-auto"
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
        onMouseDown={handleMouseDown}
      >
        <div style={{ width: totalWidth + LABEL_WIDTH + 40, minHeight: '100%' }} className="relative">
          {/* Time axis */}
          <div className="sticky top-0 bg-white z-30 border-b border-slate-100" style={{ paddingLeft: LABEL_WIDTH }}>
            <div className="relative h-8" style={{ width: totalWidth }}>
              {/* Year ticks */}
              {Array.from({ length: 14 }, (_, i) => 2014 + i).map(yr => {
                const relMonth = (yr - 2020) * 12;
                if (relMonth < HISTORY_START || relMonth > FUTURE_END) return null;
                const x = relToX(relMonth, totalWidth);
                return (
                  <div key={yr} style={{ position: 'absolute', left: x, transform: 'translateX(-50%)' }}
                    className="flex flex-col items-center pt-1">
                    <span className="text-2xs text-slate-400">{yr}</span>
                    <div className="w-px h-2 bg-slate-200 mt-0.5" />
                  </div>
                );
              })}
              {/* Anchor */}
              <div style={{ position: 'absolute', left: anchorX, transform: 'translateX(-50%)' }}
                className="flex flex-col items-center pt-0.5">
                <span className="text-2xs font-bold text-teal-700 whitespace-nowrap">▲ Anchor</span>
                <div className="w-px h-2 bg-teal-500 mt-0.5" />
              </div>
              {/* New anchor */}
              {newAnchor && (
                <div style={{ position: 'absolute', left: newAnchorX, transform: 'translateX(-50%)' }}
                  className="flex flex-col items-center pt-0.5">
                  <span className="text-2xs font-bold text-emerald-600 whitespace-nowrap">◆ New Anchor</span>
                  <div className="w-px h-2 bg-emerald-500 mt-0.5" />
                </div>
              )}
            </div>
          </div>

          {/* Lanes */}
          <div style={{ paddingLeft: LABEL_WIDTH }}>
            {LANES.map(lane => {
              const events = allEvents.filter(e => e.lane === lane.id);
              const collapsed = collapsedLanes[lane.id];
              const Icon = lane.icon;
              const h = collapsed ? LANE_HEIGHT_COLLAPSED : LANE_HEIGHT;

              return (
                <div key={lane.id} className="border-b border-slate-100" style={{ height: h }}>
                  <div className="flex items-center h-full">
                    {/* Lane label — fixed to left */}
                    <button
                      onClick={() => toggleLane(lane.id)}
                      className="absolute left-0 flex items-center gap-1.5 px-3 hover:text-slate-700 group z-20 bg-white"
                      style={{ width: LABEL_WIDTH, height: h }}
                      data-no-drag
                    >
                      {collapsed
                        ? <ChevronRight className="w-3 h-3 text-slate-300 group-hover:text-slate-500" />
                        : <ChevronDown className="w-3 h-3 text-slate-300 group-hover:text-slate-500" />}
                      <Icon className="w-3 h-3 flex-shrink-0" style={{ color: lane.color }} />
                      <span className="text-2xs font-medium text-slate-600 truncate">{lane.label}</span>
                    </button>

                    {/* Lane track */}
                    <div
                      className="relative w-full h-full"
                      onClick={(e) => handleLaneClick(lane.id, e)}
                      style={{ width: totalWidth, cursor: editMode ? 'crosshair' : undefined }}
                    >
                      {/* Track line */}
                      <div className="absolute top-1/2 left-0 right-0 h-px bg-slate-100" />

                      {/* Anchor vertical */}
                      <div style={{ position: 'absolute', left: anchorX, top: 0, bottom: 0 }} className="w-px bg-teal-200" />

                      {/* Future zone shading */}
                      {!isHistory && (
                        <div style={{ position: 'absolute', left: anchorX, right: 0, top: 0, bottom: 0 }}
                          className="bg-purple-50/30" />
                      )}

                      {/* New anchor vertical */}
                      {newAnchor && (
                        <div style={{ position: 'absolute', left: newAnchorX, top: 0, bottom: 0 }} className="w-0.5 bg-emerald-400" />
                      )}

                      {/* Event rectangles */}
                      {!collapsed && events.map(ev => {
                        const x = relToX(ev.rel, totalWidth);
                        const dur = ev.dur || 1;
                        const endX = relToX(ev.rel + dur, totalWidth);
                        let barW = Math.max(endX - x, MIN_BAR_PX);
                        const isFuture = ev.isFuture;
                        const isUserAdded = ev.userAdded;
                        const barH = 28;

                        // Determine bar style
                        let bgColor = lane.color;
                        let opacity = 1;
                        let borderStyle = 'none';
                        let borderColor = 'transparent';

                        if (isFuture) {
                          opacity = 0.7;
                          borderStyle = '2px dashed';
                          borderColor = '#a855f7';
                        }
                        if (isUserAdded) {
                          borderStyle = '2px solid';
                          borderColor = '#f97316';
                        }

                        // Can we fit text?
                        const showLabel = barW > 30;

                        return (
                          <button
                            key={ev.id}
                            data-no-drag
                            onClick={(e) => { e.stopPropagation(); handleEventClick(ev, e); }}
                            title={`${ev.label} — ${ev.date}${dur > 1 ? ` (${dur} mo)` : ''}`}
                            style={{
                              position: 'absolute',
                              top: '50%',
                              left: x,
                              width: barW,
                              height: barH,
                              transform: 'translateY(-50%)',
                              backgroundColor: bgColor,
                              opacity,
                              border: `${borderStyle}`,
                              borderColor: borderColor,
                              borderRadius: '3px',
                            }}
                            className="z-10 block hover:brightness-110 hover:shadow-md transition-all overflow-hidden"
                          >
                            {showLabel && (
                              <span className="block px-1 text-white text-left leading-tight truncate"
                                style={{ fontSize: '9px', fontWeight: 600, lineHeight: `${barH}px` }}>
                                {ev.label}
                              </span>
                            )}
                          </button>
                        );
                      })}

                      {/* Collapsed bars — thin rectangles */}
                      {collapsed && events.map(ev => {
                        const x = relToX(ev.rel, totalWidth);
                        const dur = ev.dur || 1;
                        const endX = relToX(ev.rel + dur, totalWidth);
                        const barW = Math.max(endX - x, 4);
                        return (
                          <div key={ev.id} style={{
                            position: 'absolute', top: '50%', left: x,
                            width: barW, height: 6,
                            transform: 'translateY(-50%)',
                            backgroundColor: lane.color, opacity: 0.5,
                            borderRadius: '1px',
                          }} />
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Set new anchor zone — below lanes in edit mode */}
          {editMode && (
            <div style={{ paddingLeft: LABEL_WIDTH }} className="border-t border-dashed border-emerald-300 bg-emerald-50/30">
              <div
                className="relative h-10 cursor-pointer group"
                style={{ width: totalWidth }}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left + (scrollRef.current?.scrollLeft || 0);
                  const rel = xToRel(x, totalWidth);
                  handleSetNewAnchor(rel);
                }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xs text-emerald-600 font-medium flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                    <MapPin className="w-3 h-3" /> Click to set new simulation anchor point
                  </span>
                </div>
                {/* Anchor vertical */}
                <div style={{ position: 'absolute', left: anchorX, top: 0, bottom: 0 }} className="w-px bg-teal-200" />
                {newAnchor && (
                  <div style={{ position: 'absolute', left: newAnchorX, top: 0, bottom: 0 }} className="w-0.5 bg-emerald-400" />
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Event popover */}
      {selectedEvent && (
        <EventPopover
          event={selectedEvent}
          position={popoverPos}
          onClose={() => setSelectedEvent(null)}
          editMode={editMode}
          onDelete={handleDeleteEvent}
          onEdit={() => {}}
          isFuture={selectedEvent.isFuture}
          isEdited={selectedEvent.userAdded}
        />
      )}

      {/* Add event modal */}
      {addingAt !== null && (
        <AddEventModal
          relMonth={addingAt}
          onAdd={handleAddEvent}
          onCancel={() => setAddingAt(null)}
        />
      )}
    </div>
  );
}
