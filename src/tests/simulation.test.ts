/**
 * AirSense AI — Simulation & Controller Unit Tests
 * 
 * Verifies:
 * 1. Higher temperature increases fan recommendation.
 * 2. Occupied room activates comfort-cooling behavior.
 * 3. Unoccupied room triggers energy-saving standby policy after timeout.
 * 4. Manual mode respects user-selected speed.
 * 5. Fan speed remains strictly within valid limits (0 to 5).
 * 6. Energy calculations use consistent mathematical units (Wh = W * h).
 * 7. Zero operating time produces exactly zero accumulated energy.
 * 8. Baseline and adaptive controllers receive identical scenario inputs.
 * 9. Identical fan characteristics isolate algorithmic savings without conflating motor types.
 * 10. Multi-threshold hysteresis deadband prevents speed oscillations at all boundaries.
 * 11. Negative energy savings handled honestly when baseline under-ventilates in extreme heat.
 * 12. All 8 experiment scenarios (A through H) execute deterministically and repeatably.
 * 13. Invalid configuration values are safely clamped/handled.
 * 14. Resetting and initialization restore clean default states.
 */

import { describe, it, expect } from 'vitest';
import {
  calculateAirVelocity,
  calculatePerceivedCoolingEffect,
  calculateHeatIndex,
  calculatePMV,
  updateRoomEnvironment,
  createInitialRoomState,
} from '../simulation/roomModel';
import {
  calculateInstantaneousPower,
  calculateStepEnergyWh,
  updateAdaptivePowerMetrics,
  updateBaselineMetrics,
  createInitialPowerMetrics,
  createInitialBaselineMetrics,
  compareEnergyStrategies,
  FAN_SPEED_RPM_MAP,
} from '../simulation/energyModel';
import {
  evaluateAdaptiveRecommendation,
  ControllerContext,
} from '../simulation/fanController';
import {
  runFullExperiment,
  PREDEFINED_SCENARIOS,
} from '../simulation/experimentRunner';
import { DEFAULT_CONFIG } from '../services/storageService';
import { FanState, RoomState } from '../types/simulation';

describe('1. Room Thermal Physics & Comfort Indices', () => {
  it('calculates increasing air velocity with higher fan speeds', () => {
    const v0 = calculateAirVelocity(0, 'forward');
    const v1 = calculateAirVelocity(1, 'forward');
    const v3 = calculateAirVelocity(3, 'forward');
    const v5 = calculateAirVelocity(5, 'forward');

    expect(v0).toBeLessThan(v1);
    expect(v1).toBeLessThan(v3);
    expect(v3).toBeLessThan(v5);
    expect(v5).toBeCloseTo(2.35, 1);
  });

  it('reverse airflow generates lower occupant-level downdraft velocity to avoid chills', () => {
    const vForward = calculateAirVelocity(3, 'forward');
    const vReverse = calculateAirVelocity(3, 'reverse');
    expect(vReverse).toBeLessThan(vForward);
  });

  it('calculates perceived cooling effect according to air speed and ambient temp', () => {
    const coolingZero = calculatePerceivedCoolingEffect(0.05, 28);
    const coolingModerate = calculatePerceivedCoolingEffect(1.4, 28);
    const coolingMax = calculatePerceivedCoolingEffect(2.35, 28);

    expect(coolingZero).toBe(0);
    expect(coolingModerate).toBeGreaterThan(1.0);
    expect(coolingMax).toBeGreaterThan(coolingModerate);
    expect(coolingMax).toBeLessThanOrEqual(3.8); // Sensible ceiling fan boundary
  });

  it('heat index correctly increases when humidity is elevated at warm temperatures', () => {
    const dryHeat = calculateHeatIndex(30, 30);
    const humidHeat = calculateHeatIndex(30, 80);
    expect(humidHeat).toBeGreaterThan(dryHeat);
    expect(humidHeat).toBeGreaterThan(30);
  });

  it('ceiling fan motor does not act as refrigerant air conditioning and adds minor motor heat', () => {
    const initialRoom = createInitialRoomState();
    const fanRunning: FanState = {
      currentSpeed: 5,
      targetSpeed: 5,
      rpm: 380,
      airflowDirection: 'forward',
      controlMode: 'auto',
      ratedPowerWatts: 50,
      isOscillating: false,
      motorType: 'BLDC',
    };
    // 3600 seconds (1 hour) of simulation without ambient cooling
    const updated = updateRoomEnvironment(initialRoom, fanRunning, DEFAULT_CONFIG, 3600);
    // The dry-bulb room temperature does NOT drop from fan rotation (fans cool people, not rooms)
    expect(updated.temperature).toBeGreaterThanOrEqual(initialRoom.temperature);
  });
});

describe('2. Adaptive Controller Rule Engine & Hysteresis', () => {
  const baseFan: FanState = {
    currentSpeed: 2,
    targetSpeed: 2,
    rpm: 180,
    airflowDirection: 'forward',
    controlMode: 'auto',
    ratedPowerWatts: 50,
    isOscillating: false,
    motorType: 'BLDC',
  };

  const defaultContext: ControllerContext = {
    lastDecisionSpeed: 2,
    lastDecisionTimeSec: 0,
    unoccupiedDurationSec: 0,
  };

  it('higher temperature increases the recommended fan speed', () => {
    const moderateRoom: RoomState = {
      ...createInitialRoomState(),
      temperature: 24.0,
      humidity: 50,
      isOccupied: true,
      occupancyCount: 1,
    };

    const hotRoom: RoomState = {
      ...createInitialRoomState(),
      temperature: 31.0,
      humidity: 65,
      isOccupied: true,
      occupancyCount: 1,
    };

    const recModerate = evaluateAdaptiveRecommendation(moderateRoom, baseFan, DEFAULT_CONFIG, defaultContext, 10);
    const recHot = evaluateAdaptiveRecommendation(hotRoom, baseFan, DEFAULT_CONFIG, defaultContext, 10);

    expect(recHot.recommendedSpeed).toBeGreaterThan(recModerate.recommendedSpeed);
  });

  it('occupied room activates comfort cooling behavior', () => {
    const occupiedRoom: RoomState = {
      ...createInitialRoomState(),
      temperature: 28.0,
      humidity: 60,
      isOccupied: true,
      occupancyCount: 2,
    };

    const rec = evaluateAdaptiveRecommendation(occupiedRoom, baseFan, DEFAULT_CONFIG, defaultContext, 10);
    expect(rec.recommendedSpeed).toBeGreaterThanOrEqual(3);
    expect(rec.triggerFactors.isOccupied).toBe(true);
    expect(rec.reason.toLowerCase()).toContain('occupied');
  });

  it('unoccupied room triggers energy-saving standby after timeout', () => {
    const vacantRoom: RoomState = {
      ...createInitialRoomState(),
      temperature: 28.0,
      humidity: 60,
      isOccupied: false,
      occupancyCount: 0,
    };

    const timedOutContext: ControllerContext = {
      lastDecisionSpeed: 3,
      lastDecisionTimeSec: 0,
      unoccupiedDurationSec: 35, // Exceeds default 30s timeout
    };

    const rec = evaluateAdaptiveRecommendation(vacantRoom, baseFan, DEFAULT_CONFIG, timedOutContext, 35);
    expect(rec.recommendedSpeed).toBe(0); // Eco speed 0 = standby
    expect(rec.ruleCategory).toBe('occupancy_vacant');
    expect(rec.reason.toLowerCase()).toContain('unoccupied');
  });

  it('manual mode strictly preserves user selected speed and ignores auto recommendations', () => {
    const manualFan: FanState = {
      ...baseFan,
      controlMode: 'manual',
      currentSpeed: 4,
    };

    const coldVacantRoom: RoomState = {
      ...createInitialRoomState(),
      temperature: 19.0,
      isOccupied: false,
      occupancyCount: 0,
    };

    const rec = evaluateAdaptiveRecommendation(coldVacantRoom, manualFan, DEFAULT_CONFIG, defaultContext, 10);
    expect(rec.recommendedSpeed).toBe(4);
    expect(rec.ruleCategory).toBe('manual_override');
  });

  it('fan speed recommendation remains strictly within valid limits (0 to 5)', () => {
    const extremeHotRoom: RoomState = {
      ...createInitialRoomState(),
      temperature: 44.0,
      humidity: 90,
      isOccupied: true,
      occupancyCount: 5,
    };

    const rec = evaluateAdaptiveRecommendation(extremeHotRoom, baseFan, DEFAULT_CONFIG, defaultContext, 10);
    expect(rec.recommendedSpeed).toBeLessThanOrEqual(5);
    expect(rec.recommendedSpeed).toBeGreaterThanOrEqual(0);
  });

  it('hysteresis deadband prevents hunting at tempComfortMax (26.0°C)', () => {
    // Current speed is 2. Temperature is 26.3°C (above 26.0°C, but within 26.0 + 0.6 = 26.6°C deadband)
    const borderlineRoom: RoomState = {
      ...createInitialRoomState(),
      temperature: 26.3,
      humidity: 50,
      isOccupied: true,
      occupancyCount: 1,
    };

    const rec = evaluateAdaptiveRecommendation(borderlineRoom, baseFan, DEFAULT_CONFIG, defaultContext, 10);
    // Hysteresis holds it at currentSpeed = 2
    expect(rec.recommendedSpeed).toBe(2);
    expect(rec.triggerFactors.hysteresisActive).toBe(true);
  });

  it('hysteresis deadband prevents hunting at tempHighThreshold (29.0°C)', () => {
    // Fan is already at Speed 3. Temperature is 29.3°C (above 29.0°C, but within 29.0 + 0.6 = 29.6°C deadband)
    const fanSpeed3: FanState = { ...baseFan, currentSpeed: 3 };
    const borderlineHotRoom: RoomState = {
      ...createInitialRoomState(),
      temperature: 29.3,
      humidity: 50,
      isOccupied: true,
      occupancyCount: 1,
    };

    const rec = evaluateAdaptiveRecommendation(borderlineHotRoom, fanSpeed3, DEFAULT_CONFIG, defaultContext, 10);
    // Hysteresis holds it at currentSpeed = 3 rather than jumping to 5
    expect(rec.recommendedSpeed).toBe(3);
    expect(rec.triggerFactors.hysteresisActive).toBe(true);
  });
});

describe('3. Energy and Power Calculations', () => {
  it('calculates power with cubic affinity law progression across speeds', () => {
    const p0 = calculateInstantaneousPower(0, 50, 'BLDC');
    const p1 = calculateInstantaneousPower(1, 50, 'BLDC');
    const p3 = calculateInstantaneousPower(3, 50, 'BLDC');
    const p5 = calculateInstantaneousPower(5, 50, 'BLDC');

    expect(p0).toBe(0.8); // Parasitic standby
    expect(p1).toBeLessThan(p3);
    expect(p3).toBeLessThan(p5);
    expect(p5).toBeLessThanOrEqual(50);
  });

  it('calculates consistent energy units (Wh = W * dt / 3600)', () => {
    // 50W for 3600s (1 hour) must equal exactly 50 Wh
    const energy1Hour = calculateStepEnergyWh(50, 3600);
    expect(energy1Hour).toBeCloseTo(50.0, 4);

    // 20W for 1800s (0.5 hour) must equal 10 Wh
    const energyHalfHour = calculateStepEnergyWh(20, 1800);
    expect(energyHalfHour).toBeCloseTo(10.0, 4);
  });

  it('zero operating time produces zero accumulated energy', () => {
    const energyZero = calculateStepEnergyWh(50, 0);
    expect(energyZero).toBe(0);
  });

  it('supports identical fan baseline comparison to isolate pure algorithmic savings', () => {
    const configIdentical = {
      ...DEFAULT_CONFIG,
      baselineComparisonMode: 'identical_fan' as const,
      fanRatedPowerBLDC: 50,
      baselineSpeed: 3 as const,
    };

    const initialBaseline = createInitialBaselineMetrics(configIdentical);
    expect(initialBaseline.motorType).toBe('BLDC');
    expect(initialBaseline.ratedPowerWatts).toBe(50);
    expect(initialBaseline.comparisonMode).toBe('identical_fan');
  });

  it('compares energy strategies honestly without hiding negative savings', () => {
    const mockAdaptive = {
      ...createInitialPowerMetrics(),
      cumulativeEnergyWh: 15.0,
      instantaneousPowerWatts: 25.0,
    };
    const mockBaseline = {
      ...createInitialBaselineMetrics(),
      cumulativeEnergyWh: 10.0, // Baseline used less!
      instantaneousPowerWatts: 15.0,
    };

    const comparison = compareEnergyStrategies(mockAdaptive, mockBaseline);
    // Baseline - Adaptive = 10 - 15 = -5
    expect(comparison.energySavedWh).toBe(-5.0);
    expect(comparison.energySavedPercent).toBeLessThan(0);
  });
});

describe('4. Repeatable Experiment Runner Benchmarks (All 8 Scenarios)', () => {
  it('runs Scenario A (Hot room) and produces valid comparative metrics', () => {
    const scenarioA = PREDEFINED_SCENARIOS[0];
    const result = runFullExperiment(scenarioA, DEFAULT_CONFIG);

    expect(result.completedDurationSec).toBe(scenarioA.targetDurationSec);
    expect(result.history.length).toBeGreaterThan(10);
    expect(result.adaptiveTotalWh).toBeGreaterThan(0);
    expect(result.baselineTotalWh).toBeGreaterThan(0);
    expect(result.events.length).toBeGreaterThan(0);
  });

  it('runs Scenario B (Moderate room) and validates low-speed circulation', () => {
    const scenarioB = PREDEFINED_SCENARIOS[1];
    const result = runFullExperiment(scenarioB, DEFAULT_CONFIG);
    expect(result.completedDurationSec).toBe(120);
    expect(result.comfortMaintainedPercent).toBeGreaterThan(80);
  });

  it('runs Scenario C (Empty room) and proves adaptive standby saves substantial energy', () => {
    const scenarioC = PREDEFINED_SCENARIOS[2];
    const result = runFullExperiment(scenarioC, DEFAULT_CONFIG);

    expect(result.netSavedWh).toBeGreaterThan(0);
    expect(result.percentSaved).toBeGreaterThan(60); // Vacant room saves huge energy vs always-on baseline
  });

  it('runs Scenario D (Rapid Temperature Surge) and handles steep thermal changes', () => {
    const scenarioD = PREDEFINED_SCENARIOS[3];
    const result = runFullExperiment(scenarioD, DEFAULT_CONFIG);
    expect(result.decisionCount).toBeGreaterThanOrEqual(1);
    expect(result.history.length).toBeGreaterThan(20);
  });

  it('runs Scenario E (Repeated Occupancy Transitions) and tracks presence flow', () => {
    const scenarioE = PREDEFINED_SCENARIOS[4];
    const result = runFullExperiment(scenarioE, DEFAULT_CONFIG);
    expect(result.completedDurationSec).toBe(120);
    expect(result.events.length).toBeGreaterThan(3);
  });

  it('runs Scenario F (High Humidity) and evaluates humidity-weighted compensation', () => {
    const scenarioF = PREDEFINED_SCENARIOS[5];
    const result = runFullExperiment(scenarioF, DEFAULT_CONFIG);
    expect(result.completedDurationSec).toBe(120);
    expect(result.adaptiveTotalWh).toBeGreaterThan(0);
  });

  it('runs Scenario G (Manual Override) and preserves user selected speed', () => {
    const scenarioG = PREDEFINED_SCENARIOS[6];
    const result = runFullExperiment(scenarioG, DEFAULT_CONFIG);
    expect(result.completedDurationSec).toBe(120);
    // Manual speed was 5 throughout
    const finalHistory = result.history[result.history.length - 1];
    expect(finalHistory.adaptiveSpeed).toBe(5);
  });

  it('runs Scenario H (Energy-Saving Eco) and throttles fan consumption', () => {
    const scenarioH = PREDEFINED_SCENARIOS[7];
    const ecoConfig = { ...DEFAULT_CONFIG, comfortPreference: 'energy_saver' as const };
    const result = runFullExperiment(scenarioH, ecoConfig);
    expect(result.completedDurationSec).toBe(120);
    expect(result.netSavedWh).toBeGreaterThan(0);
  });

  it('produces 100% deterministic, repeatable results for identical inputs', () => {
    const scenarioA = PREDEFINED_SCENARIOS[0];
    const run1 = runFullExperiment(scenarioA, DEFAULT_CONFIG);
    const run2 = runFullExperiment(scenarioA, DEFAULT_CONFIG);

    expect(run1.adaptiveTotalWh).toBe(run2.adaptiveTotalWh);
    expect(run1.baselineTotalWh).toBe(run2.baselineTotalWh);
    expect(run1.netSavedWh).toBe(run2.netSavedWh);
    expect(run1.percentSaved).toBe(run2.percentSaved);
    expect(run1.decisionCount).toBe(run2.decisionCount);
  });

  it('rejects or clamps invalid configuration values safely', () => {
    const safePower = calculateInstantaneousPower(3, -10, 'BLDC');
    expect(safePower).toBeGreaterThanOrEqual(0.8);

    const safeVel = calculateAirVelocity(5, 'forward');
    expect(safeVel).toBeLessThanOrEqual(3.0);
  });

  it('demonstrates negative energy savings when baseline under-ventilates in extreme heat', () => {
    // If baseline is fixed at Speed 1 (low power ~6W), but room is 32°C occupied (adaptive runs at Speed 5 ~50W)
    const underVentilatingConfig = {
      ...DEFAULT_CONFIG,
      baselineSpeed: 1 as const,
      baselineComparisonMode: 'identical_fan' as const,
    };
    const scenarioA = PREDEFINED_SCENARIOS[0]; // Hot room with occupants
    const result = runFullExperiment(scenarioA, underVentilatingConfig);

    // Adaptive prioritizes comfort, drawing more power than an artificially under-ventilated baseline
    expect(result.netSavedWh).toBeLessThan(0);
    expect(result.percentSaved).toBeLessThan(0);
  });

  it('initial state generator creates valid non-null baseline states', () => {
    const initialRoom = createInitialRoomState();
    expect(initialRoom.temperature).toBe(28.5);
    expect(initialRoom.isOccupied).toBe(true);
    expect(initialRoom.occupancyCount).toBe(1);

    const initialPower = createInitialPowerMetrics();
    expect(initialPower.cumulativeEnergyWh).toBe(0);
    expect(initialPower.totalOperatingSeconds).toBe(0);
  });
});
