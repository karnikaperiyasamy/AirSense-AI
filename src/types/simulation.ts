/**
 * AirSense AI — Type Definitions
 * Simulation Engine, Energy Models, Controller Strategies, and Analytics
 * 
 * IMPORTANT: Software Simulation Prototype. All calculations are mathematical
 * estimates and simulated values. No physical hardware is connected.
 */

export type AirflowDirection = 'forward' | 'reverse'; // forward = downdraft (cooling), reverse = updraft (winter destratification)
export type ControlMode = 'auto' | 'manual' | 'eco' | 'sleep';
export type FanSpeedLevel = 0 | 1 | 2 | 3 | 4 | 5;
export type ComfortPreference = 'comfort_first' | 'balanced' | 'energy_saver';

export interface RoomState {
  temperature: number; // Celsius (e.g. 18.0 - 38.0)
  humidity: number; // % Relative Humidity (0 - 100)
  occupancyCount: number; // 0, 1, 2, ...
  isOccupied: boolean;
  ambientTemp: number; // Natural background outdoor/room equilibrium
  ambientHumidity: number;
  apparentComfortTemp: number; // Effective perceived temperature accounting for fan air velocity cooling effect
  heatIndex: number; // Perceived heat index (Steadman / NOAA formula)
  airVelocityMps: number; // Air velocity at occupant level in meters per second
  thermalComfortPMV: number; // Predicted Mean Vote (-3 cold, 0 neutral, +3 hot)
  lastOccupancyChangeTimestamp: number;
}

export interface FanState {
  currentSpeed: FanSpeedLevel;
  targetSpeed: FanSpeedLevel;
  rpm: number; // Revolutions per minute (0 - 400)
  airflowDirection: AirflowDirection;
  controlMode: ControlMode;
  ratedPowerWatts: number; // Max power at speed 5 (default 50W for modern BLDC)
  isOscillating: boolean;
  motorType: 'BLDC' | 'Induction';
}

export interface PowerMetrics {
  instantaneousPowerWatts: number;
  cumulativeEnergyWh: number;
  totalOperatingSeconds: number;
  occupiedOperatingSeconds: number;
  unoccupiedOperatingSeconds: number;
  costEstimateUSD: number;
}

export interface BaselineMetrics {
  fixedSpeed: FanSpeedLevel;
  ratedPowerWatts: number;
  motorType: 'BLDC' | 'Induction';
  comparisonMode: 'identical_fan' | 'legacy_induction';
  instantaneousPowerWatts: number;
  cumulativeEnergyWh: number;
  costEstimateUSD: number;
}

export interface EnergyComparison {
  adaptiveEnergyWh: number;
  baselineEnergyWh: number;
  energySavedWh: number;
  energySavedPercent: number; // Can be negative if adaptive uses more power (honest accounting)
  costSavedUSD: number;
  instantaneousPowerDifferenceWatts: number;
}

export interface ControllerRecommendation {
  recommendedSpeed: FanSpeedLevel;
  recommendedDirection: AirflowDirection;
  reason: string;
  ruleCategory: 'occupancy_vacant' | 'comfort_cooling' | 'high_heat_humidity' | 'mild_air_circulation' | 'winter_destratification' | 'manual_override';
  triggerFactors: {
    isOccupied: boolean;
    temperature: number;
    humidity: number;
    heatIndex: number;
    effectiveCoolingEffectC: number;
    hysteresisActive: boolean;
  };
  confidenceScore: number; // 0.0 - 1.0 (for future ML model compatibility)
  decisionModel: 'rule_based_v1' | 'simulated_ml_ensemble';
}

export interface SimulationEvent {
  id: string;
  timestamp: number; // Simulated elapsed seconds
  displayTime: string; // Formatted simulated time
  category: 'comfort' | 'energy' | 'occupancy' | 'control' | 'system';
  level: 'info' | 'success' | 'warning' | 'alert';
  message: string;
  details?: string;
}

export interface SimulationConfig {
  tickIntervalMs: number; // Real-world interval between steps
  timeMultiplier: number; // Simulation speedup factor: 1x, 5x, 20x, 60x
  tempComfortMin: number; // Lower bound of comfortable zone (°C, default 22)
  tempComfortMax: number; // Upper bound of comfortable zone (°C, default 26)
  tempHighThreshold: number; // Elevated threshold triggering max fan speed (°C, default 29)
  humidityComfortMax: number; // Upper humidity comfort threshold (%, default 65)
  occupancyTimeoutSec: number; // Seconds of no occupancy before fan ramps down/turns off (default 30)
  hysteresisBandC: number; // Temperature hysteresis buffer to prevent short-cycling (°C, default 0.6)
  defaultFanSpeed: FanSpeedLevel;
  fanRatedPowerBLDC: number; // Watts (default 50W)
  fanRatedPowerBaseline: number; // Watts (default 75W induction)
  baselineSpeed: FanSpeedLevel; // Fixed speed for baseline (default 3)
  electricityRatePerKwh: number; // USD per kWh (default $0.14)
  comfortPreference: ComfortPreference;
  ecoSpeedWhenUnoccupied: FanSpeedLevel; // 0 (off) or 1 (low)
  baselineComparisonMode: 'identical_fan' | 'legacy_induction'; // identical = isolates algorithmic savings; legacy = includes motor upgrade
}

export interface HistoricalDataPoint {
  timeSec: number;
  temperature: number;
  humidity: number;
  occupancy: number;
  adaptiveSpeed: FanSpeedLevel;
  baselineSpeed: FanSpeedLevel;
  adaptivePowerW: number;
  baselinePowerW: number;
  adaptiveEnergyWh: number;
  baselineEnergyWh: number;
  savedEnergyWh: number;
  perceivedTempC: number;
}

export interface ExperimentScenario {
  id: string;
  name: string;
  code: string;
  badge: string;
  description: string;
  targetDurationSec: number;
  initialTemp: number;
  initialHumidity: number;
  initialOccupancy: number;
  initialMode: ControlMode;
  scheduledEvents: Array<{
    atSec: number;
    tempChange?: number;
    humidityChange?: number;
    occupancySet?: number;
    description: string;
  }>;
}

export interface ExperimentResult {
  scenarioId: string;
  scenarioName: string;
  completedDurationSec: number;
  adaptiveTotalWh: number;
  baselineTotalWh: number;
  netSavedWh: number;
  percentSaved: number;
  costSavedUSD: number;
  avgPerceivedTempDelta: number;
  comfortMaintainedPercent: number;
  decisionCount: number;
  history: HistoricalDataPoint[];
  events: SimulationEvent[];
  completedAt: string;
}
