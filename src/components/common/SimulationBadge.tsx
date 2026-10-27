import React, { useState } from 'react';
import { AlertTriangle, Info, CheckCircle2 } from 'lucide-react';

export const SimulationBadge: React.FC = () => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onClick={() => setShowTooltip(!showTooltip)}
        className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/40 text-amber-300 text-xs font-semibold cursor-pointer hover:bg-amber-500/20 transition-all select-none shadow-sm"
        title="Click for simulation model transparency details"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
        </span>
        <span className="tracking-wide">SIMULATION MODE — NO PHYSICAL HARDWARE CONNECTED</span>
        <Info className="w-3.5 h-3.5 text-amber-400 ml-1" />
      </div>

      {showTooltip && (
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 p-4 rounded-xl glass-panel shadow-2xl border border-amber-500/30 text-xs text-slate-200 z-50">
          <div className="flex items-center space-x-2 font-bold text-amber-300 mb-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span>Simulation Disclosure & Transparency</span>
          </div>
          <p className="text-slate-300 leading-relaxed mb-2">
            This prototype operates <strong>entirely in virtual software</strong>. All sensor readings,
            fan RPMs, power levels (Watts), and energy savings (Wh) are mathematically modeled estimates.
          </p>
          <div className="space-y-1.5 text-slate-400 border-t border-slate-700/60 pt-2 text-[11px]">
            <div className="flex items-center space-x-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
              <span>Thermal comfort modeled via ASHRAE 55 & NOAA Heat Index</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
              <span>Power modeled via Fluid Dynamics Fan Affinity Laws (P ∝ RPM³)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
              <span>No physical ESP32, hardware sensors, or physical fan attached</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
