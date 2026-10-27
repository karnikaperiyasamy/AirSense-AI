/**
 * AirSense AI — Baseline Controller Strategy
 * 
 * Represents standard non-adaptive ceiling fan operation:
 * - Operates at a fixed speed (typically Level 3 or 4) selected manually by user.
 * - Does NOT detect occupancy (fan continues running when occupants leave).
 * - Does NOT adjust speed dynamically as temperature rises or falls.
 * - Typical induction motor baseline (higher slip and standby draw).
 * 
 * Used for rigorous, equal-duration side-by-side comparison against the Adaptive Controller.
 */

import { FanSpeedLevel, FanState, SimulationConfig } from '../types/simulation';

export interface BaselineState {
  speed: FanSpeedLevel;
  ratedPowerWatts: number;
  motorType: 'Induction';
}

export function evaluateBaselineRecommendation(
  config: SimulationConfig
): { speed: FanSpeedLevel; direction: 'forward' } {
  return {
    speed: config.baselineSpeed,
    direction: 'forward',
  };
}

export function createInitialBaselineFanState(config?: Partial<SimulationConfig>): FanState {
  const speed = config?.baselineSpeed ?? 3;
  return {
    currentSpeed: speed,
    targetSpeed: speed,
    rpm: 250,
    airflowDirection: 'forward',
    controlMode: 'manual', // Non-adaptive baseline behaves as manual fixed speed
    ratedPowerWatts: config?.fanRatedPowerBaseline ?? 75,
    isOscillating: false,
    motorType: 'Induction',
  };
}
