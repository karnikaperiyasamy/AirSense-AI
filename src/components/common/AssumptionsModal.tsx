import React from 'react';
import { X, ShieldCheck, AlertCircle, Info, BookOpen } from 'lucide-react';

interface AssumptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AssumptionsModal: React.FC<AssumptionsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl my-8 p-6 sm:p-8 rounded-2xl glass-panel border border-cyan-500/30 shadow-2xl text-slate-200">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          aria-label="Close Modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-wide">Assumptions & Technical Limitations</h2>
            <p className="text-xs text-cyan-400 font-mono">AirSense AI System Documentation & Technical Specifications</p>
          </div>
        </div>

        <div className="space-y-6 text-sm leading-relaxed max-h-[68vh] overflow-y-auto pr-2">
          {/* Section 1 */}
          <div className="p-4 rounded-xl bg-navy-850/70 border border-slate-700/50">
            <h3 className="font-semibold text-cyan-300 flex items-center space-x-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>1. Fundamental Fan Physics & Human Thermal Comfort</span>
            </h3>
            <p className="text-slate-300 mb-2">
              A conventional fan <strong>does not reduce the dry-bulb room temperature</strong> like a refrigeration air conditioner.
              Instead, ceiling fans accelerate air velocity across human skin, which substantially amplifies convective and
              evaporative heat dissipation.
            </p>
            <p className="text-slate-400 text-xs">
              • Modeled using <strong>ASHRAE Standard 55</strong> and ISO 7730: Air velocity of ~1.4 m/s (Speed 3) produces a perceived cooling effect of ~1.5°C to 2.2°C.<br />
              • Heat Index calculated via the NOAA / Steadman polynomial regression combining dry-bulb temperature and relative humidity.
            </p>
          </div>

          {/* Section 2 */}
          <div className="p-4 rounded-xl bg-navy-850/70 border border-slate-700/50">
            <h3 className="font-semibold text-energy-green flex items-center space-x-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-energy-green" />
              <span>2. Aerodynamic Power Model (Fan Affinity Laws)</span>
            </h3>
            <p className="text-slate-300 mb-2">
              Electrical power consumption follows fluid dynamics affinity relationships:
            </p>
            <div className="p-2.5 rounded-lg bg-navy-950 font-mono text-xs text-cyan-300 mb-2">
              P(W) = P_standby + P_rated × (RPM / RPM_max)³ × (1 / η_motor)
            </div>
            <p className="text-slate-400 text-xs">
              • Modern <strong>BLDC (Brushless DC)</strong> motor modeled at 50W max rating, 0.8W standby, ~85% average motor efficiency.<br />
              • Baseline motor modeled as a traditional <strong>AC Induction</strong> motor at 75W max rating, 1.2W standby, with higher low-speed slip losses.
            </p>
          </div>

          {/* Section 3 */}
          <div className="p-4 rounded-xl bg-navy-850/70 border border-slate-700/50">
            <h3 className="font-semibold text-cyan-300 flex items-center space-x-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>3. Defined Baseline Strategy</span>
            </h3>
            <p className="text-slate-300 mb-2">
              The baseline represents standard non-automated user behaviour: a fan left running continuously at a fixed speed (default Level 3, 250 RPM) regardless of room occupancy or thermal fluctuations.
            </p>
            <p className="text-slate-400 text-xs">
              • Both controllers are evaluated in parallel under identical virtual environmental conditions, timestamps, and durations.
            </p>
          </div>

          {/* Section 4 */}
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
            <h3 className="font-semibold text-amber-300 flex items-center space-x-2 mb-2">
              <AlertCircle className="w-4 h-4 text-amber-400" />
              <span>4. Scope & Simulation Limitations</span>
            </h3>
            <ul className="list-disc list-inside space-y-1 text-slate-300 text-xs">
              <li><strong>Zero Physical Sensors:</strong> All readings (PIR occupancy, DHT22 temperature, capacitive humidity) are synthesized in software.</li>
              <li><strong>Simplified Single-Zone:</strong> Thermal dynamics assume a well-mixed 30m³ room without full 3D Navier-Stokes CFD turbulence modeling.</li>
              <li><strong>Estimates vs Verification:</strong> Energy savings are calculated theoretical comparisons based on engineering equations, not field-verified utility billing data.</li>
              <li><strong>Hysteresis Buffering:</strong> ±0.6°C temperature deadband implemented to prevent real-world contactor/motor hunting.</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-semibold text-sm transition-all shadow-glow-cyan"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
};
