import React from 'react';
import {
  PowerMetrics,
  BaselineMetrics,
  EnergyComparison,
  HistoricalDataPoint,
  SimulationConfig,
} from '../types/simulation';
import {
  Zap,
  TrendingDown,
  Clock,
  Activity,
  Layers,
  Leaf,
  Info,
  DollarSign,
  PieChart as PieIcon,
  HelpCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { calculateInstantaneousPower } from '../simulation/energyModel';

interface EnergyAnalyticsPageProps {
  powerMetrics: PowerMetrics;
  baselineMetrics: BaselineMetrics;
  energyComparison: EnergyComparison;
  history: HistoricalDataPoint[];
  config: SimulationConfig;
}

export const EnergyAnalyticsPage: React.FC<EnergyAnalyticsPageProps> = ({
  powerMetrics,
  baselineMetrics,
  energyComparison,
  history,
  config,
}) => {
  // Pre-calculate theoretical Cubic Affinity Law curve points (Speed 0 to 5)
  const affinityCurveData = [0, 1, 2, 3, 4, 5].map((lvl) => ({
    speed: `Speed ${lvl}`,
    bldcPowerW: calculateInstantaneousPower(lvl as any, config.fanRatedPowerBLDC, 'BLDC'),
    inductionPowerW: calculateInstantaneousPower(lvl as any, config.fanRatedPowerBaseline, 'Induction'),
  }));

  const totalSec = Math.max(1, powerMetrics.totalOperatingSeconds);
  const occupiedPct = Math.round((powerMetrics.occupiedOperatingSeconds / totalSec) * 100);
  const unoccupiedPct = Math.round((powerMetrics.unoccupiedOperatingSeconds / totalSec) * 100);

  const hasSufficientData = history.length >= 3;

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center space-x-2">
            <Zap className="w-6 h-6 text-cyan-400" />
            <span>Energy Analytics & Power Consumption</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Real-time power integration (Wh = W × h), Fan Affinity Laws (P ∝ RPM³), and baseline comparative metrics
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-xs font-semibold flex items-center space-x-1.5">
            <Leaf className="w-3.5 h-3.5" />
            <span>Tariff: ${config.electricityRatePerKwh}/kWh</span>
          </span>
        </div>
      </div>

      {/* Top Telemetry Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Adaptive Cumulative Energy */}
        <div className="p-5 rounded-2xl glass-panel border border-cyan-500/30 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Adaptive Energy Consumed</span>
            <Zap className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold font-mono text-white">
            {powerMetrics.cumulativeEnergyWh.toFixed(3)}{' '}
            <span className="text-sm font-normal text-slate-400">Wh</span>
          </div>
          <div className="text-[11px] text-cyan-300 mt-1">
            Instant: {powerMetrics.instantaneousPowerWatts.toFixed(1)} W (Est. Cost: ${powerMetrics.costEstimateUSD.toFixed(4)})
          </div>
        </div>

        {/* Baseline Cumulative Energy */}
        <div className="p-5 rounded-2xl glass-panel border border-slate-700/60 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Fixed Baseline Energy ({baselineMetrics.motorType})</span>
            <Activity className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-extrabold font-mono text-slate-300">
            {baselineMetrics.cumulativeEnergyWh.toFixed(3)}{' '}
            <span className="text-sm font-normal text-slate-400">Wh</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Instant: {baselineMetrics.instantaneousPowerWatts.toFixed(1)} W (Fixed Speed {baselineMetrics.fixedSpeed}, {baselineMetrics.motorType})
          </div>
        </div>

        {/* Net Savings % (Handles positive, zero, and negative values honestly) */}
        <div className={`p-5 rounded-2xl glass-panel shadow-xl ${
          energyComparison.energySavedPercent >= 0
            ? 'border border-emerald-500/40 glow-border-green'
            : 'border border-amber-500/40'
        }`}>
          <div className={`flex items-center justify-between text-xs mb-1 font-semibold ${
            energyComparison.energySavedPercent >= 0 ? 'text-emerald-400' : 'text-amber-400'
          }`}>
            <span>
              {energyComparison.energySavedPercent >= 0
                ? 'Net Algorithmic Savings'
                : 'Elevated Draw (Comfort Priority)'}
            </span>
            <TrendingDown className="w-4 h-4" />
          </div>
          <div className={`text-2xl font-extrabold font-mono ${
            energyComparison.energySavedPercent >= 0 ? 'text-emerald-300' : 'text-amber-300'
          }`}>
            {energyComparison.energySavedPercent >= 0 ? '+' : ''}
            {energyComparison.energySavedPercent.toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-300 mt-1">
            Difference: {energyComparison.energySavedWh.toFixed(3)} Wh (${energyComparison.costSavedUSD.toFixed(4)})
          </div>
        </div>

        {/* Operating Hours Breakdown */}
        <div className="p-5 rounded-2xl glass-panel border border-slate-700/60 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Occupancy Exposure</span>
            <Clock className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-extrabold font-mono text-white">
            {occupiedPct}% <span className="text-sm font-normal text-slate-400">Occupied</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Unoccupied: {unoccupiedPct}% ({Math.round(powerMetrics.unoccupiedOperatingSeconds)}s duration)
          </div>
        </div>
      </div>

      {/* Main Charts: Energy over Time & Instantaneous Power */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cumulative Energy Chart */}
        <div className="p-5 rounded-2xl glass-panel border border-slate-700/60 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center space-x-2">
                <Zap className="w-4 h-4 text-cyan-400" />
                <span>Cumulative Energy Consumption (Wh)</span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Continuous integration: E(t) = ∫ P(t) dt
              </p>
            </div>
          </div>

          {!hasSufficientData ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500 text-xs">
              <Info className="w-6 h-6 mb-2 text-slate-600" />
              <span>Accumulating simulation points... please allow simulation to run for a few seconds.</span>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorBaseline" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#94A3B8" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#94A3B8" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorAdaptive" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="timeSec" stroke="#64748B" fontSize={10} tickFormatter={(val) => `${val}s`} />
                  <YAxis stroke="#64748B" fontSize={10} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0B132B', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                    labelFormatter={(val) => `Sim Time: ${val}s`}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Area
                    type="monotone"
                    dataKey="baselineEnergyWh"
                    name="Fixed Baseline (Wh)"
                    stroke="#94A3B8"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorBaseline)"
                  />
                  <Area
                    type="monotone"
                    dataKey="adaptiveEnergyWh"
                    name="AirSense Adaptive (Wh)"
                    stroke="#06B6D4"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorAdaptive)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Instantaneous Power Comparison Chart */}
        <div className="p-5 rounded-2xl glass-panel border border-slate-700/60 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center space-x-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>Instantaneous Power Draw (Watts)</span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Dynamic power variations responding to occupancy and thermal shifts
              </p>
            </div>
          </div>

          {!hasSufficientData ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500 text-xs">
              <Info className="w-6 h-6 mb-2 text-slate-600" />
              <span>Simulating power waveform telemetry...</span>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="timeSec" stroke="#64748B" fontSize={10} tickFormatter={(val) => `${val}s`} />
                  <YAxis stroke="#64748B" fontSize={10} domain={[0, 80]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0B132B', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                    labelFormatter={(val) => `Sim Time: ${val}s`}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Line
                    type="stepAfter"
                    dataKey="baselinePowerW"
                    name="Baseline Power (W)"
                    stroke="#94A3B8"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="stepAfter"
                    dataKey="adaptivePowerW"
                    name="Adaptive BLDC Power (W)"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Aerodynamic Power Curve Chart & Formula Disclosure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Fan Affinity Laws Cubic Curve */}
        <div className="lg:col-span-7 p-5 rounded-2xl glass-panel border border-slate-700/60 shadow-xl flex flex-col justify-between">
          <div className="mb-4 pb-2 border-b border-slate-800">
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center space-x-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Fluid Dynamics: Fan Affinity Law (P ∝ RPM³)</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Why lower speeds unlock dramatic exponential power savings compared to traditional linear throttling
            </p>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={affinityCurveData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="speed" stroke="#64748B" fontSize={10} />
                <YAxis stroke="#64748B" fontSize={10} domain={[0, 85]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B132B', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Line
                  type="monotone"
                  dataKey="inductionPowerW"
                  name="Baseline AC Induction (W)"
                  stroke="#94A3B8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                />
                <Line
                  type="monotone"
                  dataKey="bldcPowerW"
                  name="AirSense BLDC Motor (W)"
                  stroke="#06B6D4"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Mathematical Model Card */}
        <div className="lg:col-span-5 p-5 rounded-2xl glass-panel border border-cyan-500/30 shadow-xl flex flex-col justify-between text-xs text-slate-300">
          <div>
            <div className="flex items-center space-x-2 text-sm font-bold text-white mb-3 pb-2 border-b border-slate-800">
              <HelpCircle className="w-4 h-4 text-cyan-400" />
              <span>Mathematical Energy Formulation</span>
            </div>

            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-navy-850 font-mono text-[11px] text-cyan-300 border border-slate-800">
                Energy (Wh) = Power (W) × (Time (seconds) / 3600)
              </div>

              <p className="leading-relaxed text-slate-400">
                Power is modeled via fluid mechanics:
              </p>

              <div className="p-3 rounded-xl bg-navy-850 font-mono text-[11px] text-emerald-300 border border-slate-800">
                P_aero = P_rated × (RPM / RPM_max)³
              </div>

              <ul className="list-disc list-inside space-y-1 text-slate-400 text-[11px]">
                <li>Speed 1 (110 RPM) consumes ~6W (vs ~18W induction)</li>
                <li>Speed 3 (250 RPM) consumes ~19W (vs ~42W induction)</li>
                <li>Standby (0 RPM) consumes 0.8W micro-draw</li>
              </ul>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
            * All figures represent simulation model estimates; not verified utility bill measurements.
          </div>
        </div>
      </div>
    </div>
  );
};
