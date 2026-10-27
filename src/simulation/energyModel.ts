/**
 * AirSense AI — Energy & Power Calculation Engine
 * 
 * Incorporates Fan Affinity Laws (Aerodynamic Power P ∝ RPM³),
 * BLDC motor efficiency curves, standby parasitic draw, and time-step energy integration.
 * 
 * Formula:
 * Energy (Wh) = Power (W) × Time (hours)
 * Power (W) = P_standby + P_rated × (RPM / RPM_max)³ × (1 / motorEfficiency)
 */

import { FanSpeedLevel, FanState, PowerMetrics, BaselineMetrics, EnergyComparison, SimulationConfig } from '../types/simulation';

// Nominal RPM mapping for each fan speed level (0 to 5)
export const FAN_SPEED_RPM_MAP: Record<FanSpeedLevel, number> = {
  0: 0,
  1: 110,
  2: 180,
  3: 250,
  4: 320,
  5: 380, // Max rated speed
};

/**
 * Calculates instantaneous electrical power (Watts) for a fan.
 * Uses aerodynamic cubic affinity law plus standby controller power and motor efficiency.
 * 
 * @param speed Level 0 to 5
 * @param ratedMaxWatts Maximum power at Speed 5 (e.g. 50W for modern BLDC, 75W for induction)
 * @param motorType 'BLDC' or 'Induction'
 */
export function calculateInstantaneousPower(
  speed: FanSpeedLevel,
  ratedMaxWatts: number = 50,
  motorType: 'BLDC' | 'Induction' = 'BLDC'
): number {
  const safeRatedW = Math.max(10, ratedMaxWatts);
  if (speed === 0) {
    // Parasitic standby power (microcontroller, RF receiver, sensors)
    return motorType === 'BLDC' ? 0.8 : 1.2;
  }

  const maxRpm = FAN_SPEED_RPM_MAP[5];
  const currentRpm = FAN_SPEED_RPM_MAP[speed];
  const rpmRatio = currentRpm / maxRpm;

  if (motorType === 'BLDC') {
    // BLDC (Brushless DC) Motors: High efficiency across all speeds (~82% - 88%)
    // Base aerodynamic power follows cubic law: (RPM / RPM_max)^3
    const standbyW = 0.8;
    const aeroPower = (safeRatedW - 4) * Math.pow(rpmRatio, 2.7); // aerodynamic exponent ~2.7-3.0
    const inverterLosses = 2.0 * Math.pow(rpmRatio, 1.2);
    const totalW = standbyW + aeroPower + inverterLosses;
    return Number(Math.min(safeRatedW, Math.max(standbyW, totalW)).toFixed(1));
  } else {
    // Traditional AC Induction Motor: Lower low-speed efficiency due to slip losses
    const standbyW = 1.2;
    // Induction capacitors cause higher minimum power draw even on low speeds
    const baseW = 14; 
    const variableW = (safeRatedW - baseW) * Math.pow(rpmRatio, 2.2);
    const totalW = standbyW + baseW + variableW;
    return Number(Math.min(safeRatedW, Math.max(standbyW, totalW)).toFixed(1));
  }
}

/**
 * Integrates power over time step to produce energy in Watt-hours (Wh).
 * 
 * Formula:
 * Energy (Wh) = Power (W) × (dtSec / 3600)
 */
export function calculateStepEnergyWh(powerWatts: number, dtSec: number): number {
  if (dtSec <= 0 || powerWatts <= 0) return 0;
  return (powerWatts * dtSec) / 3600;
}

/**
 * Updates cumulative power metrics for the adaptive controller over one time step.
 */
export function updateAdaptivePowerMetrics(
  currentMetrics: PowerMetrics,
  currentSpeed: FanSpeedLevel,
  ratedPowerW: number,
  isOccupied: boolean,
  dtSec: number,
  ratePerKwh: number
): PowerMetrics {
  const powerW = calculateInstantaneousPower(currentSpeed, ratedPowerW, 'BLDC');
  const stepWh = calculateStepEnergyWh(powerW, dtSec);
  const newCumulativeWh = currentMetrics.cumulativeEnergyWh + stepWh;

  const totalOperatingSeconds = currentMetrics.totalOperatingSeconds + dtSec;
  const occupiedOperatingSeconds = currentMetrics.occupiedOperatingSeconds + (isOccupied ? dtSec : 0);
  const unoccupiedOperatingSeconds = currentMetrics.unoccupiedOperatingSeconds + (!isOccupied ? dtSec : 0);
  const costEstimateUSD = (newCumulativeWh / 1000) * ratePerKwh;

  return {
    instantaneousPowerWatts: powerW,
    cumulativeEnergyWh: Number(newCumulativeWh.toFixed(4)),
    totalOperatingSeconds,
    occupiedOperatingSeconds,
    unoccupiedOperatingSeconds,
    costEstimateUSD: Number(costEstimateUSD.toFixed(4)),
  };
}

/**
 * Updates baseline comparison metrics over the same time step.
 * When comparisonMode is 'identical_fan', both baseline and adaptive use the exact same
 * motor type (BLDC) and rated wattage (e.g. 50W) to scientifically isolate the
 * algorithmic savings (speed modulation & occupancy gating).
 * When 'legacy_induction', compares against a traditional AC Induction motor (75W).
 */
export function updateBaselineMetrics(
  currentMetrics: BaselineMetrics,
  fixedSpeed: FanSpeedLevel,
  ratedPowerW: number,
  motorType: 'BLDC' | 'Induction',
  comparisonMode: 'identical_fan' | 'legacy_induction',
  dtSec: number,
  ratePerKwh: number
): BaselineMetrics {
  const powerW = calculateInstantaneousPower(fixedSpeed, ratedPowerW, motorType);
  const stepWh = calculateStepEnergyWh(powerW, dtSec);
  const newCumulativeWh = currentMetrics.cumulativeEnergyWh + stepWh;
  const costEstimateUSD = (newCumulativeWh / 1000) * ratePerKwh;

  return {
    fixedSpeed,
    ratedPowerWatts: ratedPowerW,
    motorType,
    comparisonMode,
    instantaneousPowerWatts: powerW,
    cumulativeEnergyWh: Number(newCumulativeWh.toFixed(4)),
    costEstimateUSD: Number(costEstimateUSD.toFixed(4)),
  };
}

/**
 * Evaluates comparative energy metrics between Adaptive and Baseline controllers.
 * Rigorous accounting: Displays positive savings when adaptive saves energy,
 * and negative values if adaptive consumes more (no fake savings).
 */
export function compareEnergyStrategies(
  adaptive: PowerMetrics,
  baseline: BaselineMetrics
): EnergyComparison {
  const adaptiveEnergyWh = adaptive.cumulativeEnergyWh;
  const baselineEnergyWh = baseline.cumulativeEnergyWh;
  const energySavedWh = Number((baselineEnergyWh - adaptiveEnergyWh).toFixed(4));
  
  let energySavedPercent = 0;
  if (baselineEnergyWh > 0.0001) {
    energySavedPercent = Number(((energySavedWh / baselineEnergyWh) * 100).toFixed(1));
  }

  const costSavedUSD = Number((baseline.costEstimateUSD - adaptive.costEstimateUSD).toFixed(4));
  const powerDiffWatts = Number((baseline.instantaneousPowerWatts - adaptive.instantaneousPowerWatts).toFixed(1));

  return {
    adaptiveEnergyWh,
    baselineEnergyWh,
    energySavedWh,
    energySavedPercent,
    costSavedUSD,
    instantaneousPowerDifferenceWatts: powerDiffWatts,
  };
}

/**
 * Initializes default power metrics.
 */
export function createInitialPowerMetrics(): PowerMetrics {
  return {
    instantaneousPowerWatts: 0,
    cumulativeEnergyWh: 0,
    totalOperatingSeconds: 0,
    occupiedOperatingSeconds: 0,
    unoccupiedOperatingSeconds: 0,
    costEstimateUSD: 0,
  };
}

/**
 * Initializes default baseline metrics.
 */
export function createInitialBaselineMetrics(config?: Partial<SimulationConfig>): BaselineMetrics {
  const fixedSpeed = config?.baselineSpeed ?? 3;
  const comparisonMode = config?.baselineComparisonMode ?? 'identical_fan';
  const isIdentical = comparisonMode === 'identical_fan';
  const motorType: 'BLDC' | 'Induction' = isIdentical ? 'BLDC' : 'Induction';
  const ratedPower = isIdentical
    ? (config?.fanRatedPowerBLDC ?? 50)
    : (config?.fanRatedPowerBaseline ?? 75);
  const initialPower = calculateInstantaneousPower(fixedSpeed, ratedPower, motorType);
  return {
    fixedSpeed,
    ratedPowerWatts: ratedPower,
    motorType,
    comparisonMode,
    instantaneousPowerWatts: initialPower,
    cumulativeEnergyWh: 0,
    costEstimateUSD: 0,
  };
}
