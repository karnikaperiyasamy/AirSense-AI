/**
 * AirSense AI — Adaptive Fan Controller Decision Engine
 * 
 * Implements a transparent, rule-based adaptive controller with thermal comfort indices,
 * hysteresis buffering to prevent rapid cycling, occupancy timeouts, and human-readable explanations.
 * 
 * IMPORTANT: This is a rule-based expert decision system with an extensible interface
 * for future machine learning models. It does not falsely claim to be a deep neural net.
 */

import {
  FanSpeedLevel,
  AirflowDirection,
  RoomState,
  FanState,
  ControllerRecommendation,
  SimulationConfig,
  ComfortPreference
} from '../types/simulation';
import { calculateAirVelocity, calculatePerceivedCoolingEffect } from './roomModel';

export interface ControllerContext {
  lastDecisionSpeed: FanSpeedLevel;
  lastDecisionTimeSec: number;
  unoccupiedDurationSec: number;
}

/**
 * Evaluates room conditions and generates adaptive control recommendation.
 */
export function evaluateAdaptiveRecommendation(
  room: RoomState,
  currentFan: FanState,
  config: SimulationConfig,
  context: ControllerContext,
  elapsedSec: number
): ControllerRecommendation {
  const { isOccupied, temperature, humidity, heatIndex } = room;
  const { comfortPreference, occupancyTimeoutSec, hysteresisBandC, ecoSpeedWhenUnoccupied } = config;

  // 1. Check if user is in Manual Mode
  if (currentFan.controlMode === 'manual') {
    return {
      recommendedSpeed: currentFan.currentSpeed,
      recommendedDirection: currentFan.airflowDirection,
      reason: `Manual Mode Active: Fan speed locked at Level ${currentFan.currentSpeed} by user override.`,
      ruleCategory: 'manual_override',
      triggerFactors: {
        isOccupied,
        temperature,
        humidity,
        heatIndex,
        effectiveCoolingEffectC: calculatePerceivedCoolingEffect(
          calculateAirVelocity(currentFan.currentSpeed, currentFan.airflowDirection),
          temperature
        ),
        hysteresisActive: false,
      },
      confidenceScore: 1.0,
      decisionModel: 'rule_based_v1',
    };
  }

  // 2. Occupancy Evaluation & Timeout
  if (!isOccupied) {
    if (context.unoccupiedDurationSec >= occupancyTimeoutSec) {
      const ecoSpeed = ecoSpeedWhenUnoccupied;
      const powerSavingsText = ecoSpeed === 0 ? '0.8W standby' : 'minimal 3.5W';
      return {
        recommendedSpeed: ecoSpeed,
        recommendedDirection: 'forward',
        reason: `Room Unoccupied for ${Math.round(context.unoccupiedDurationSec)}s (timeout: ${occupancyTimeoutSec}s) → Energy Saving Mode activated at Level ${ecoSpeed} (${powerSavingsText}).`,
        ruleCategory: 'occupancy_vacant',
        triggerFactors: {
          isOccupied: false,
          temperature,
          humidity,
          heatIndex,
          effectiveCoolingEffectC: 0,
          hysteresisActive: false,
        },
        confidenceScore: 0.98,
        decisionModel: 'rule_based_v1',
      };
    } else {
      // Grace period before auto-downshift
      const remainingSec = Math.max(0, Math.round(occupancyTimeoutSec - context.unoccupiedDurationSec));
      return {
        recommendedSpeed: currentFan.currentSpeed,
        recommendedDirection: currentFan.airflowDirection,
        reason: `Room recently vacated. Maintaining current airflow during ${remainingSec}s presence confirmation window before standby.`,
        ruleCategory: 'occupancy_vacant',
        triggerFactors: {
          isOccupied: false,
          temperature,
          humidity,
          heatIndex,
          effectiveCoolingEffectC: calculatePerceivedCoolingEffect(
            calculateAirVelocity(currentFan.currentSpeed, currentFan.airflowDirection),
            temperature
          ),
          hysteresisActive: false,
        },
        confidenceScore: 0.85,
        decisionModel: 'rule_based_v1',
      };
    }
  }

  // 3. Room is Occupied: Thermal Comfort Rule Matrix
  const occupancyPrefix = `Room occupied (${room.occupancyCount} ${room.occupancyCount === 1 ? 'person' : 'people'})`;
  
  // Determine comfort threshold shifts based on preference
  let tempComfortMin = config.tempComfortMin;
  let tempComfortMax = config.tempComfortMax;
  let tempHighThreshold = config.tempHighThreshold;

  if (comfortPreference === 'comfort_first') {
    // Shifts targets down: cooler preference, higher airflow
    tempComfortMin -= 1.0;
    tempComfortMax -= 1.0;
    tempHighThreshold -= 1.0;
  } else if (comfortPreference === 'energy_saver') {
    // Shifts targets up: accepts higher room warmth before ramping fan
    tempComfortMin += 1.0;
    tempComfortMax += 1.0;
    tempHighThreshold += 1.0;
  }

  // Hysteresis calculation: if current speed was set, require exceeding threshold + hysteresis to step up,
  // or below threshold - hysteresis to step down.
  const isHysteresisDamping = (targetSpeed: FanSpeedLevel, currentSpeed: FanSpeedLevel, effectiveTemp: number, threshold: number): boolean => {
    if (targetSpeed > currentSpeed && effectiveTemp < threshold + hysteresisBandC) {
      return true; // Don't ramp up prematurely
    }
    if (targetSpeed < currentSpeed && effectiveTemp > threshold - hysteresisBandC) {
      return true; // Don't ramp down prematurely
    }
    return false;
  };

  let targetSpeed: FanSpeedLevel = 0;
  let direction: AirflowDirection = 'forward';
  let category: ControllerRecommendation['ruleCategory'] = 'comfort_cooling';
  let rationale = '';

  // Case A: Cold / Cool conditions (Winter Destratification)
  if (temperature < 20.0) {
    targetSpeed = 1;
    direction = 'reverse';
    category = 'winter_destratification';
    rationale = `${occupancyPrefix} in cool room (${temperature.toFixed(1)}°C) → Reverse updraft at Level 1 redistributes trapped ceiling heat without creating a draft on occupants.`;
  }
  // Case B: Mild Comfortable conditions (20.0°C - 23.5°C)
  else if (temperature < tempComfortMin) {
    targetSpeed = 1;
    direction = 'forward';
    category = 'mild_air_circulation';
    rationale = `${occupancyPrefix} in mild conditions (${temperature.toFixed(1)}°C, ${humidity.toFixed(0)}% RH) → Level 1 gentle circulation maintains fresh indoor air exchange with minimal power draw.`;
  }
  // Case C: Moderate Warmth (23.5°C - 26.5°C)
  else if (temperature <= tempComfortMax) {
    if (humidity > config.humidityComfortMax) {
      targetSpeed = 3;
      category = 'high_heat_humidity';
      rationale = `${occupancyPrefix} + comfortable temp (${temperature.toFixed(1)}°C) with elevated humidity (${humidity.toFixed(0)}% RH, Heat Index ${heatIndex.toFixed(1)}°C) → Fan speed boosted to Level 3 to accelerate evaporative cooling.`;
    } else {
      targetSpeed = 2;
      category = 'comfort_cooling';
      rationale = `${occupancyPrefix} + optimal comfort zone (${temperature.toFixed(1)}°C, ${humidity.toFixed(0)}% RH) → Level 2 steady breeze maintains neutral thermal comfort (PMV ~0.0).`;
    }
  }
  // Case D: Warm conditions (26.5°C - 29.5°C)
  else if (temperature <= tempHighThreshold) {
    if (humidity >= 65) {
      targetSpeed = 4;
      category = 'high_heat_humidity';
      rationale = `${occupancyPrefix} + elevated heat index (${heatIndex.toFixed(1)}°C, ${humidity.toFixed(0)}% RH) → Level 4 brisk airflow creates ~2.2°C perceived cooling effect to restore comfort.`;
    } else {
      targetSpeed = 3;
      category = 'comfort_cooling';
      rationale = `${occupancyPrefix} + warm conditions (${temperature.toFixed(1)}°C) → Level 3 provides effective convective cooling (~1.5°C perceived drop) while conserving motor power.`;
    }
  }
  // Case E: Hot / Extreme conditions (> 29.5°C)
  else {
    targetSpeed = 5;
    category = 'high_heat_humidity';
    rationale = `${occupancyPrefix} + high heat load (${temperature.toFixed(1)}°C, Heat Index ${heatIndex.toFixed(1)}°C) → Maximum airflow (Level 5, ~2.35 m/s) delivers peak perceived cooling (~2.8°C).`;
  }

  // 4. Apply Hysteresis Check against current speed
  let hysteresisActive = false;
  const currentSpeed = currentFan.currentSpeed;
  
  if (currentSpeed > 0 && Math.abs(targetSpeed - currentSpeed) === 1) {
    // If the difference is only 1 speed level, check if we are within hysteresis deadband
    const tempDelta = Math.abs(temperature - tempComfortMax);
    if (tempDelta < hysteresisBandC) {
      // Damped by hysteresis: maintain current speed to prevent rapid cycling
      targetSpeed = currentSpeed;
      hysteresisActive = true;
      rationale += ` [Hysteresis active: stabilized at Level ${targetSpeed} to avoid hunting]`;
    }
  }

  const airVel = calculateAirVelocity(targetSpeed, direction);
  const coolingC = calculatePerceivedCoolingEffect(airVel, temperature);

  return {
    recommendedSpeed: targetSpeed,
    recommendedDirection: direction,
    reason: rationale,
    ruleCategory: category,
    triggerFactors: {
      isOccupied: true,
      temperature,
      humidity,
      heatIndex,
      effectiveCoolingEffectC: Number(coolingC.toFixed(2)),
      hysteresisActive,
    },
    confidenceScore: 0.95,
    decisionModel: 'rule_based_v1',
  };
}
