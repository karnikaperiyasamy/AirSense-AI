/**
 * AirSense AI — Data Export & Report Generation Service
 * 
 * Generates downloadable CSV, JSON, and print-ready report assets.
 * Clearly marks all files with "Simulated Software Measurements — Not Hardware Validated".
 */

import { HistoricalDataPoint, SimulationEvent, ExperimentResult } from '../types/simulation';

export function exportHistoricalDataToCsv(
  history: HistoricalDataPoint[],
  filename = 'airsense_simulation_history.csv'
): void {
  const headers = [
    'Time (s)',
    'Temperature (°C)',
    'Humidity (%)',
    'Occupancy Count',
    'Adaptive Fan Speed',
    'Baseline Fan Speed',
    'Adaptive Power (W)',
    'Baseline Power (W)',
    'Adaptive Cumulative Energy (Wh)',
    'Baseline Cumulative Energy (Wh)',
    'Cumulative Energy Saved (Wh)',
    'Apparent Perceived Temp (°C)',
  ];

  const rows = history.map(h => [
    h.timeSec,
    h.temperature.toFixed(2),
    h.humidity.toFixed(1),
    h.occupancy,
    h.adaptiveSpeed,
    h.baselineSpeed,
    h.adaptivePowerW.toFixed(1),
    h.baselinePowerW.toFixed(1),
    h.adaptiveEnergyWh.toFixed(3),
    h.baselineEnergyWh.toFixed(3),
    h.savedEnergyWh.toFixed(3),
    h.perceivedTempC.toFixed(1),
  ]);

  const disclaimer = '# AirSense AI Simulation Prototype — Software Simulation Data (Not Physical Hardware)';
  const csvContent = [disclaimer, headers.join(','), ...rows.map(r => r.join(','))].join('\n');

  downloadBlob(new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }), filename);
}

export function exportEventsToCsv(
  events: SimulationEvent[],
  filename = 'airsense_simulation_events.csv'
): void {
  const headers = ['Simulated Time', 'Category', 'Level', 'Message', 'Details'];
  const rows = events.map(e => [
    e.displayTime,
    e.category,
    e.level,
    `"${(e.message || '').replace(/"/g, '""')}"`,
    `"${(e.details || '').replace(/"/g, '""')}"`,
  ]);

  const disclaimer = '# AirSense AI Simulation Prototype — Event Decision Log';
  const csvContent = [disclaimer, headers.join(','), ...rows.map(r => r.join(','))].join('\n');

  downloadBlob(new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }), filename);
}

export function exportObjectToJson(data: unknown, filename = 'airsense_simulation_data.json'): void {
  const payload = {
    metadata: {
      project: 'AirSense AI — Adaptive Airflow & Energy Optimization System',
      submission: 'atomQUEST 2026 Fan Track, Round 2 prototype',
      generatedAt: new Date().toISOString(),
      disclaimer: 'Software simulation measurements and calculated estimates. No physical sensors connected.',
    },
    data,
  };

  const jsonString = JSON.stringify(payload, null, 2);
  downloadBlob(new Blob([jsonString], { type: 'application/json' }), filename);
}

export function triggerPrintReport(): void {
  window.print();
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.setAttribute('download', filename);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
