import React from 'react';
import { ControllerRecommendation } from '../../types/simulation';
import { Cpu, CheckCircle2, AlertTriangle, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

interface DecisionCardProps {
  recommendation: ControllerRecommendation | null;
}

export const DecisionCard: React.FC<DecisionCardProps> = ({ recommendation }) => {
  if (!recommendation) {
    return (
      <div className="w-full rounded-2xl glass-panel border border-slate-700/60 p-4 sm:p-5 flex items-center justify-center text-slate-400 text-sm">
        <Cpu className="w-5 h-5 mr-2 animate-pulse text-cyan-400" />
        <span>Initializing adaptive decision engine...</span>
      </div>
    );
  }

  const { recommendedSpeed, recommendedDirection, reason, ruleCategory, triggerFactors, confidenceScore } = recommendation;

  return (
    <div className="w-full rounded-2xl glass-panel border border-cyan-500/30 p-4 sm:p-6 shadow-2xl relative overflow-hidden">
      {/* Decorative gradient corner */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-cyan-500/10 via-transparent to-transparent pointer-events-none" />

      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center space-x-2">
              <span>Adaptive Decision Engine</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-cyan-950 border border-cyan-400/30 text-cyan-300">
                Rule-Based v1.2
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Deterministic comfort-optimization engine evaluating ASHRAE 55 thermal comfort metrics
            </p>
          </div>
        </div>

        {/* Confidence & Energy Status */}
        <div className="flex items-center space-x-2">
          {triggerFactors.hysteresisActive && (
            <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-mono">
              Hysteresis Damping Active
            </span>
          )}
          <div className="flex items-center space-x-1 px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <Zap className="w-3.5 h-3.5" />
            <span>{(confidenceScore * 100).toFixed(0)}% Confidence</span>
          </div>
        </div>
      </div>

      {/* Primary Decision Banner */}
      <div className="p-4 rounded-xl bg-navy-850/80 border border-slate-700/60 my-3">
        <div className="text-xs uppercase font-mono tracking-wider text-cyan-400 mb-1 flex items-center space-x-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>Active Control Rationale</span>
        </div>
        <p className="text-sm sm:text-base font-medium text-slate-100 leading-relaxed">
          {reason}
        </p>
      </div>

      {/* Trigger Factors Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
        <div className="p-2.5 rounded-xl bg-navy-950/70 border border-slate-800">
          <div className="text-slate-400 text-[11px]">Recommended Speed</div>
          <div className="font-mono font-bold text-sm text-cyan-300 mt-0.5">
            {recommendedSpeed === 0 ? 'OFF (Standby)' : `Level ${recommendedSpeed}`}
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-navy-950/70 border border-slate-800">
          <div className="text-slate-400 text-[11px]">Airflow Direction</div>
          <div className="font-mono font-bold text-sm text-white mt-0.5">
            {recommendedDirection === 'forward' ? 'Downdraft (Cooling)' : 'Updraft (Destrat)'}
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-navy-950/70 border border-slate-800">
          <div className="text-slate-400 text-[11px]">Perceived Heat Index</div>
          <div className="font-mono font-bold text-sm text-amber-300 mt-0.5">
            {triggerFactors.heatIndex.toFixed(1)}°C
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-navy-950/70 border border-slate-800">
          <div className="text-slate-400 text-[11px]">Perceived Cooling ΔT</div>
          <div className="font-mono font-bold text-sm text-emerald-300 mt-0.5">
            -{triggerFactors.effectiveCoolingEffectC.toFixed(1)}°C Wind Chill
          </div>
        </div>
      </div>
    </div>
  );
};
