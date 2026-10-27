import React from 'react';
import { Play, Sparkles, X, ArrowRight, CheckCircle2 } from 'lucide-react';

interface DemoModalProps {
  isOpen: boolean;
  step: number;
  message: string;
  onNext: () => void;
  onCancel: () => void;
}

export const DemoModal: React.FC<DemoModalProps> = ({
  isOpen,
  step,
  message,
  onNext,
  onCancel,
}) => {
  if (!isOpen) return null;

  const totalSteps = 4;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-lg w-full p-5 rounded-2xl glass-panel border border-cyan-400/40 shadow-2xl animate-fade-in text-slate-100">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-300">
            <Sparkles className="w-4 h-4" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
            Interactive Walkthrough Demo
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-400 font-mono">
            Step {step} of {totalSteps}
          </span>
          <button
            onClick={onCancel}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="w-full bg-slate-800/80 rounded-full h-1.5 mb-3 overflow-hidden">
        <div
          className="bg-cyan-400 h-1.5 rounded-full transition-all duration-500"
          style={{ width: `${(step / totalSteps) * 100}%` }}
        />
      </div>

      <p className="text-sm text-slate-200 leading-relaxed mb-4">
        {message}
      </p>

      <div className="flex items-center justify-between pt-2 border-t border-slate-700/60">
        <button
          onClick={onCancel}
          className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          Exit Demo Mode
        </button>

        <button
          onClick={onNext}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-navy-950 font-bold text-xs shadow-glow-cyan transition-all"
        >
          <span>{step === totalSteps ? 'Finish Demo' : 'Next Scenario Step'}</span>
          {step === totalSteps ? (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ) : (
            <ArrowRight className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
};
