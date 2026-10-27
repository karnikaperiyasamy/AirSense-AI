/**
 * AirSense AI — Persistent Storage Service (LocalStorage)
 * 
 * Safely persists user configurations, simulation preferences,
 * and experiment histories in browser local storage.
 */

import { SimulationConfig, ExperimentResult } from '../types/simulation';

const CONFIG_STORAGE_KEY = 'airsense_ai_config_v1';
const EXPERIMENTS_STORAGE_KEY = 'airsense_ai_experiments_v1';

export const DEFAULT_CONFIG: SimulationConfig = {
  tickIntervalMs: 1000,
  timeMultiplier: 1, // 1x, 5x, 20x, 60x
  tempComfortMin: 22.0,
  tempComfortMax: 26.0,
  tempHighThreshold: 29.0,
  humidityComfortMax: 65,
  occupancyTimeoutSec: 30,
  hysteresisBandC: 0.6,
  defaultFanSpeed: 3,
  fanRatedPowerBLDC: 50,
  fanRatedPowerBaseline: 75,
  baselineSpeed: 3,
  electricityRatePerKwh: 0.14,
  comfortPreference: 'balanced',
  ecoSpeedWhenUnoccupied: 0,
  baselineComparisonMode: 'identical_fan',
};

export function loadStoredConfig(): SimulationConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_CONFIG, ...parsed };
  } catch (err) {
    console.warn('Failed to parse stored config; restoring defaults', err);
    return DEFAULT_CONFIG;
  }
}

export function saveStoredConfig(config: SimulationConfig): void {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch (err) {
    console.error('Failed to save config to localStorage', err);
  }
}

export function loadStoredExperiments(): ExperimentResult[] {
  try {
    const raw = localStorage.getItem(EXPERIMENTS_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed to load stored experiments', err);
    return [];
  }
}

export function saveExperimentResult(result: ExperimentResult): void {
  try {
    const current = loadStoredExperiments();
    const updated = [result, ...current.filter(e => e.scenarioId !== result.scenarioId)].slice(0, 10);
    localStorage.setItem(EXPERIMENTS_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save experiment result', err);
  }
}

export function clearStoredData(): void {
  try {
    localStorage.removeItem(CONFIG_STORAGE_KEY);
    localStorage.removeItem(EXPERIMENTS_STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear localStorage data', err);
  }
}
