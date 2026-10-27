/**
 * AirSense AI — Room Physics & Thermal Environment Simulation Model
 * 
 * Physics-based models for room thermal dynamics, human thermal comfort (ASHRAE 55),
 * sensible heat from occupants, and perceived cooling effect from air velocity.
 * 
 * IMPORTANT: A fan does NOT mechanically cool ambient air like a refrigerant AC.
 * Instead, it accelerates air velocity across human skin, enhancing convective and
 * evaporative heat transfer to lower perceived temperature (Apparent / Wind-Chill equivalent).
 */

import { RoomState, FanState, SimulationConfig } from '../types/simulation';

/**
 * Calculates air velocity (m/s) at occupant level (approx 1.5m below fan)
 * based on fan speed level (0-5) and direction.
 */
export function calculateAirVelocity(speed: number, direction: 'forward' | 'reverse'): number {
  if (speed === 0) return 0.05; // Still indoor air baseline
  
  // Forward downdraft directs airflow straight down at occupants
  // Speed 1: ~0.4 m/s (gentle breeze)
  // Speed 2: ~0.8 m/s (light breeze)
  // Speed 3: ~1.3 m/s (moderate breeze)
  // Speed 4: ~1.8 m/s (fresh airflow)
  // Speed 5: ~2.3 m/s (strong circulation)
  const baseVelocity = [0.05, 0.45, 0.90, 1.40, 1.90, 2.35][speed] || 0.05;
  
  // Reverse updraft pulls air upward to redistribute stratified ceiling heat.
  // Floor-level air velocity is reduced by ~60% to avoid draftiness while circulating.
  return direction === 'forward' ? baseVelocity : baseVelocity * 0.40;
}

/**
 * Calculates perceived cooling effect (ΔT in °C) from air movement.
 * Based on ASHRAE Standard 55 / ISO 7730 elevated air speed model.
 * ΔT_perceived ≈ 1.2 * sqrt(v) for human skin under typical room clothing (0.5 - 0.7 clo).
 */
export function calculatePerceivedCoolingEffect(airVelocityMps: number, ambientTemp: number): number {
  if (airVelocityMps <= 0.1) return 0;
  
  // If ambient temperature is above skin temperature (~36.5°C), high airflow can actually
  // warm skin rather than cool it unless sweating is active.
  if (ambientTemp > 37.0) {
    return Math.max(0, 0.5 * (Math.sqrt(airVelocityMps) - 0.3));
  }
  
  // Effective cooling reduction in °C perceived by occupants:
  // e.g. at 1.4 m/s (speed 3) -> ~1.42°C cooling
  // at 2.35 m/s (speed 5) -> ~1.84 - 2.8°C cooling depending on ambient warmth
  const factor = ambientTemp >= 28 ? 1.6 : 1.35;
  const cooling = factor * Math.pow(airVelocityMps, 0.55);
  return Math.min(cooling, 3.8); // Max sensible cooling delta from standard ceiling fan
}

/**
 * Calculates NOAA / Steadman Heat Index formula for temperature (°C) and relative humidity (%).
 * Valid for T >= 26°C. For lower temperatures, returns dry bulb temp.
 */
export function calculateHeatIndex(tempC: number, rhPercent: number): number {
  if (tempC < 25.0) {
    return tempC;
  }
  
  // Convert Celsius to Fahrenheit for NOAA polynomial regression
  const T = (tempC * 9) / 5 + 32;
  const R = Math.max(0, Math.min(100, rhPercent));
  
  // Rothfusz regression equation
  let HI = -42.379 +
    2.04901523 * T +
    10.14333127 * R -
    0.22475541 * T * R -
    0.00683783 * T * T -
    0.05481717 * R * R +
    0.00122874 * T * T * R +
    0.00085282 * T * R * R -
    0.00000199 * T * T * R * R;

  // Adjustments for low/high humidity boundaries
  if (R < 13 && T >= 80 && T <= 112) {
    const adj = ((13 - R) / 4) * Math.sqrt((17 - Math.abs(T - 95)) / 17);
    HI -= adj;
  } else if (R > 85 && T >= 80 && T <= 87) {
    const adj = ((R - 85) / 10) * ((87 - T) / 5);
    HI += adj;
  }
  
  const heatIndexC = ((HI - 32) * 5) / 9;
  return Number(heatIndexC.toFixed(1));
}

/**
 * Simplified PMV (Predicted Mean Vote) calculation from -3 (cold) to +3 (hot).
 * Neutral comfort is around 0 (-0.5 to +0.5).
 */
export function calculatePMV(effectiveTempC: number, rhPercent: number): number {
  // Optimal comfort reference: 24°C at 50% RH
  const tempDeviation = effectiveTempC - 24.0;
  const humidityPenalty = Math.max(0, (rhPercent - 55) * 0.015);
  
  // PMV sensitivity: ~0.33 PMV points per degree Celsius
  const rawPmv = tempDeviation * 0.35 + humidityPenalty;
  return Number(Math.max(-3, Math.min(3, rawPmv)).toFixed(2));
}

/**
 * Evolve room environmental state over one time step dtSec.
 * Applies:
 * 1. Passive heat exchange with ambient outdoor environment (Newton's cooling)
 * 2. Sensible and latent heat emission from occupants (~85W sensible, +15W latent per person)
 * 3. Airflow circulation and perceived comfort temperature update
 */
export function updateRoomEnvironment(
  currentState: RoomState,
  fanState: FanState,
  config: SimulationConfig,
  dtSec: number
): RoomState {
  const dtHours = dtSec / 3600;
  
  // 1. Passive thermal drift towards ambient equilibrium
  // Thermal conductivity / insulation factor: room reaches ambient equilibrium over ~4-8 hours if unconditioned
  const kThermalExchange = 0.22; // fraction per hour
  const tempDrift = -kThermalExchange * (currentState.temperature - currentState.ambientTemp) * dtHours;
  
  // 2. Sensible heat from occupants (e.g. 0.08°C per person per hour in typical 30m³ room)
  const occupantThermalGain = currentState.occupancyCount * 0.09 * dtHours;
  
  // Motor heat dissipation (tiny fraction from ceiling fan motor, ~10-20W into ceiling boundary layer)
  const fanMotorHeatGain = (fanState.currentSpeed > 0 ? 0.012 : 0) * dtHours;
  
  // Calculate new room temperature (dry bulb)
  const newTemp = Number(
    Math.max(12, Math.min(45, currentState.temperature + tempDrift + occupantThermalGain + fanMotorHeatGain)).toFixed(2)
  );
  
  // 3. Humidity evolution
  // Passive drift towards ambient humidity
  const kHumidityExchange = 0.28;
  const humidityDrift = -kHumidityExchange * (currentState.humidity - currentState.ambientHumidity) * dtHours;
  // Occupants respire moisture: approx +0.6% RH per person per hour in closed room
  const occupantMoistureGain = currentState.occupancyCount * 0.65 * dtHours;
  const newHumidity = Number(
    Math.max(15, Math.min(95, currentState.humidity + humidityDrift + occupantMoistureGain)).toFixed(1)
  );
  
  // 4. Calculate air velocity and perceived cooling
  const airVelocityMps = calculateAirVelocity(fanState.currentSpeed, fanState.airflowDirection);
  const coolingEffectC = calculatePerceivedCoolingEffect(airVelocityMps, newTemp);
  const heatIndex = calculateHeatIndex(newTemp, newHumidity);
  
  // Apparent comfort temperature is what occupant feels after wind chill / cooling effect
  const apparentComfortTemp = Number(Math.max(10, heatIndex - coolingEffectC).toFixed(1));
  const thermalComfortPMV = calculatePMV(apparentComfortTemp, newHumidity);
  
  return {
    ...currentState,
    temperature: newTemp,
    humidity: newHumidity,
    airVelocityMps,
    apparentComfortTemp,
    heatIndex,
    thermalComfortPMV,
  };
}

/**
 * Creates default initial room state.
 */
export function createInitialRoomState(): RoomState {
  return {
    temperature: 28.5, // Warm initial room
    humidity: 62.0, // Moderate-high humidity
    occupancyCount: 1, // 1 occupant
    isOccupied: true,
    ambientTemp: 30.0, // Warm outdoor weather
    ambientHumidity: 60.0,
    apparentComfortTemp: 28.5,
    heatIndex: 30.2,
    airVelocityMps: 0.05,
    thermalComfortPMV: 1.5,
    lastOccupancyChangeTimestamp: 0,
  };
}
