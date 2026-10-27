/**
 * AirSense AI — Simulation Event Logging Engine
 * 
 * Records, formats, categorizes, and buffers real-time simulation events
 * with simulated time stamps and decision rationale.
 */

import { SimulationEvent } from '../types/simulation';

export function formatSimulatedTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const pad = (n: number) => n.toString().padStart(2, '0');
  if (hrs > 0) {
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

export function createEvent(
  elapsedSec: number,
  category: SimulationEvent['category'],
  level: SimulationEvent['level'],
  message: string,
  details?: string
): SimulationEvent {
  return {
    id: `evt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: elapsedSec,
    displayTime: formatSimulatedTime(elapsedSec),
    category,
    level,
    message,
    details,
  };
}

export const INITIAL_EVENTS: SimulationEvent[] = [
  {
    id: 'evt-init-1',
    timestamp: 0,
    displayTime: '00:00',
    category: 'system',
    level: 'info',
    message: 'AirSense AI simulation engine initialized in Virtual Room environment.',
    details: 'Simulation mode active. No physical hardware connected.',
  },
  {
    id: 'evt-init-2',
    timestamp: 0,
    displayTime: '00:00',
    category: 'occupancy',
    level: 'info',
    message: 'Room state: 1 occupant detected. Temperature 28.5°C, Humidity 62%.',
  },
  {
    id: 'evt-init-3',
    timestamp: 0,
    displayTime: '00:00',
    category: 'control',
    level: 'success',
    message: 'Adaptive Controller engaged: Speed Level 3 recommended for comfort cooling.',
    details: 'Apparent Heat Index 30.2°C → Target airflow 1.4 m/s (18.5W BLDC draw).',
  },
];
