import React from 'react';
import {
  Fan,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  BookOpen,
  LayoutDashboard,
  Home,
  Cpu,
  Zap,
  FlaskConical,
  FileText,
  Settings as SettingsIcon,
} from 'lucide-react';
import { SimulationBadge } from './SimulationBadge';

export type ActiveTab = 'overview' | 'room' | 'ai' | 'energy' | 'experiment' | 'report' | 'settings';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isRunning: boolean;
  setIsRunning: (running: boolean) => void;
  timeMultiplier: number;
  setTimeMultiplier: (mult: number) => void;
  formattedTime: string;
  onReset: () => void;
  onStartDemo: () => void;
  onOpenAssumptions: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  isRunning,
  setIsRunning,
  timeMultiplier,
  setTimeMultiplier,
  formattedTime,
  onReset,
  onStartDemo,
  onOpenAssumptions,
}) => {
  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'room', label: 'Virtual Room', icon: Home },
    { id: 'ai', label: 'AI Control Center', icon: Cpu },
    { id: 'energy', label: 'Energy Analytics', icon: Zap },
    { id: 'experiment', label: 'Experiment Lab', icon: FlaskConical },
    { id: 'report', label: 'Performance Report', icon: FileText },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const speedOptions = [1, 5, 20, 60];

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-700/60 shadow-lg">
      {/* Top Banner Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="relative p-2 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/30 border border-cyan-500/40 text-cyan-400">
              <Fan className={`w-5 h-5 ${isRunning ? 'animate-spin-slow' : ''}`} />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-base sm:text-lg tracking-tight bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-200 bg-clip-text text-transparent">
                  AirSense AI
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 font-mono font-semibold">
                  atomQUEST 2026
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Adaptive Airflow & Energy Optimization System • Fan Track Prototype
              </p>
            </div>
          </div>

          {/* Simulation Mode Badge */}
          <SimulationBadge />

          {/* Simulation Loop Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3 bg-navy-950/80 border border-slate-700/70 rounded-xl px-2.5 py-1.5 shadow-inner">
            {/* Play/Pause */}
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`p-1.5 rounded-lg transition-colors font-medium text-xs flex items-center space-x-1 ${
                isRunning
                  ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                  : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
              }`}
              title={isRunning ? 'Pause Simulation' : 'Resume Simulation'}
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span className="hidden md:inline">{isRunning ? 'Pause' : 'Run'}</span>
            </button>

            {/* Sim Elapsed Time */}
            <div className="text-xs font-mono font-bold text-cyan-400 px-1.5" title="Simulated Elapsed Time">
              {formattedTime}
            </div>

            {/* Speed Multiplier */}
            <div className="flex items-center bg-slate-800/80 rounded-lg p-0.5 text-[11px] font-mono">
              {speedOptions.map(m => (
                <button
                  key={m}
                  onClick={() => setTimeMultiplier(m)}
                  className={`px-1.5 py-0.5 rounded transition-all ${
                    timeMultiplier === m
                      ? 'bg-cyan-500 text-navy-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title={`Run simulation at ${m}x real-time speed`}
                >
                  {m}x
                </button>
              ))}
            </div>

            {/* Reset */}
            <button
              onClick={onReset}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Reset Simulation State"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {/* Guided Demo Button */}
            <button
              onClick={onStartDemo}
              className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-semibold transition-all"
              title="Launch Guided Interactive Demonstration"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden lg:inline">Guided Demo</span>
            </button>

            {/* Assumptions Modal Button */}
            <button
              onClick={onOpenAssumptions}
              className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors"
              title="View Model Assumptions & Limitations"
            >
              <BookOpen className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800/60 overflow-x-auto">
        <nav className="flex space-x-1 sm:space-x-2 py-1.5 min-w-max" aria-label="Tabs">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ActiveTab)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
