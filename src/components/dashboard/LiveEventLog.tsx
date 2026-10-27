import React, { useState } from 'react';
import { SimulationEvent } from '../../types/simulation';
import {
  ListFilter,
  Download,
  Search,
  CheckCircle,
  AlertTriangle,
  Info,
  Clock,
  Zap,
  Users,
  Sliders,
  Settings as SystemIcon
} from 'lucide-react';
import { exportEventsToCsv } from '../../services/exportService';

interface LiveEventLogProps {
  events: SimulationEvent[];
}

export const LiveEventLog: React.FC<LiveEventLogProps> = ({ events }) => {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    { id: 'all', label: 'All Events' },
    { id: 'control', label: 'Control Decisions' },
    { id: 'comfort', label: 'Comfort & Temp' },
    { id: 'occupancy', label: 'Occupancy' },
    { id: 'energy', label: 'Energy' },
    { id: 'system', label: 'System' },
  ];

  const filteredEvents = events.filter((e) => {
    const matchesCategory = filterCategory === 'all' || e.category === filterCategory;
    const matchesSearch =
      searchQuery === '' ||
      e.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.details && e.details.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const getCategoryIcon = (category: SimulationEvent['category']) => {
    switch (category) {
      case 'control':
        return <Sliders className="w-3.5 h-3.5 text-cyan-400" />;
      case 'comfort':
        return <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />;
      case 'occupancy':
        return <Users className="w-3.5 h-3.5 text-sky-400" />;
      case 'energy':
        return <Zap className="w-3.5 h-3.5 text-amber-400" />;
      case 'system':
      default:
        return <SystemIcon className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  const getLevelBadgeClass = (level: SimulationEvent['level']) => {
    switch (level) {
      case 'alert':
        return 'bg-red-500/20 text-red-300 border-red-500/40';
      case 'warning':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'success':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'info':
      default:
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
    }
  };

  return (
    <div className="w-full rounded-2xl glass-panel border border-slate-700/60 p-4 sm:p-6 shadow-2xl flex flex-col h-[460px]">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-700/60">
        <div className="flex items-center space-x-2">
          <Clock className="w-5 h-5 text-cyan-400" />
          <div>
            <h3 className="text-base font-bold text-white">Live System Event Log</h3>
            <p className="text-xs text-slate-400">
              Transparent, real-time audit trail of all automated fan decisions
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => exportEventsToCsv(events)}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-navy-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors"
            title="Download full event log as CSV"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
        {/* Category Pills */}
        <div className="flex items-center space-x-1 overflow-x-auto pb-1 max-w-full">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setFilterCategory(c.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                filterCategory === c.id
                  ? 'bg-cyan-500 text-navy-950 font-bold'
                  : 'bg-navy-950/80 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-48">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1 rounded-lg bg-navy-950/90 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Event Items List */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {filteredEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-slate-500 text-xs">
            <Info className="w-6 h-6 mb-1 text-slate-600" />
            <span>No events match your selected filters</span>
          </div>
        ) : (
          filteredEvents.map((evt) => (
            <div
              key={evt.id}
              className="p-3 rounded-xl bg-navy-850/60 hover:bg-navy-800/80 border border-slate-800/80 transition-all flex items-start space-x-3 text-xs"
            >
              <div className="flex-shrink-0 mt-0.5 p-1 rounded-lg bg-navy-950 border border-slate-700">
                {getCategoryIcon(evt.category)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-0.5">
                  <span className="font-mono text-[11px] text-cyan-400 font-semibold">
                    {evt.displayTime}
                  </span>
                  <span
                    className={`px-1.5 py-0.2 rounded border text-[10px] font-mono font-medium ${getLevelBadgeClass(
                      evt.level
                    )}`}
                  >
                    {evt.category.toUpperCase()}
                  </span>
                </div>

                <div className="font-medium text-slate-100 leading-snug">
                  {evt.message}
                </div>

                {evt.details && (
                  <div className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    {evt.details}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
