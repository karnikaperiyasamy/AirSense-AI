/**
 * AirSense AI — Main Simulation Coordination Hook
 * 
 * Manages simulation loop, user manual overrides, room state evolution,
 * adaptive rule engine execution, baseline tracking, and real-time history recording.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  RoomState,
  FanState,
  PowerMetrics,
  BaselineMetrics,
  EnergyComparison,
  ControllerRecommendation,
  SimulationEvent,
  HistoricalDataPoint,
  SimulationConfig,
  FanSpeedLevel,
  AirflowDirection,
  ControlMode,
  ExperimentScenario,
} from '../types/simulation';
import {
  createInitialRoomState,
  updateRoomEnvironment,
  calculateHeatIndex,
} from '../simulation/roomModel';
import {
  FAN_SPEED_RPM_MAP,
  createInitialPowerMetrics,
  createInitialBaselineMetrics,
  updateAdaptivePowerMetrics,
  updateBaselineMetrics,
  compareEnergyStrategies,
} from '../simulation/energyModel';
import {
  evaluateAdaptiveRecommendation,
  ControllerContext,
} from '../simulation/fanController';
import { createEvent, INITIAL_EVENTS, formatSimulatedTime } from '../simulation/eventLogger';
import {
  DEFAULT_CONFIG,
  loadStoredConfig,
  saveStoredConfig,
} from '../services/storageService';

export function useSimulation() {
  const [config, setConfig] = useState<SimulationConfig>(() => loadStoredConfig());
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [timeMultiplier, setTimeMultiplier] = useState<number>(1);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  // Core Simulation States
  const [roomState, setRoomState] = useState<RoomState>(() => createInitialRoomState());
  const [fanState, setFanState] = useState<FanState>(() => ({
    currentSpeed: 3,
    targetSpeed: 3,
    rpm: FAN_SPEED_RPM_MAP[3],
    airflowDirection: 'forward',
    controlMode: 'auto',
    ratedPowerWatts: config.fanRatedPowerBLDC,
    isOscillating: false,
    motorType: 'BLDC',
  }));
  const [powerMetrics, setPowerMetrics] = useState<PowerMetrics>(() => createInitialPowerMetrics());
  const [baselineMetrics, setBaselineMetrics] = useState<BaselineMetrics>(() =>
    createInitialBaselineMetrics(config)
  );
  const [energyComparison, setEnergyComparison] = useState<EnergyComparison>(() =>
    compareEnergyStrategies(createInitialPowerMetrics(), createInitialBaselineMetrics(config))
  );
  const [recommendation, setRecommendation] = useState<ControllerRecommendation | null>(null);
  const [events, setEvents] = useState<SimulationEvent[]>(INITIAL_EVENTS);
  const [history, setHistory] = useState<HistoricalDataPoint[]>([]);

  // Demo walkthrough state
  const [demoActive, setDemoActive] = useState<boolean>(false);
  const [demoStep, setDemoStep] = useState<number>(0);
  const [demoMessage, setDemoMessage] = useState<string>('');

  // Refs for stable tick access
  const stateRef = useRef({
    roomState,
    fanState,
    powerMetrics,
    baselineMetrics,
    config,
    isRunning,
    timeMultiplier,
    elapsedSeconds,
    unoccupiedDurationSec: 0,
    lastSpeed: 3 as FanSpeedLevel,
  });

  // Keep ref synchronized
  useEffect(() => {
    stateRef.current.roomState = roomState;
    stateRef.current.fanState = fanState;
    stateRef.current.powerMetrics = powerMetrics;
    stateRef.current.baselineMetrics = baselineMetrics;
    stateRef.current.config = config;
    stateRef.current.isRunning = isRunning;
    stateRef.current.timeMultiplier = timeMultiplier;
    stateRef.current.elapsedSeconds = elapsedSeconds;
  }, [roomState, fanState, powerMetrics, baselineMetrics, config, isRunning, timeMultiplier, elapsedSeconds]);

  // Log an event helper
  const addEvent = useCallback((
    category: SimulationEvent['category'],
    level: SimulationEvent['level'],
    message: string,
    details?: string
  ) => {
    const newEvt = createEvent(stateRef.current.elapsedSeconds, category, level, message, details);
    setEvents(prev => [newEvt, ...prev].slice(0, 100)); // Keep newest 100
  }, []);

  // Update Config
  const updateConfig = useCallback((newConf: Partial<SimulationConfig>) => {
    setConfig(prev => {
      const merged = { ...prev, ...newConf };
      saveStoredConfig(merged);
      return merged;
    });
  }, []);

  // Set Manual Fan Speed
  const setManualFanSpeed = useCallback((speed: FanSpeedLevel) => {
    setFanState(prev => ({
      ...prev,
      currentSpeed: speed,
      targetSpeed: speed,
      rpm: FAN_SPEED_RPM_MAP[speed],
      controlMode: 'manual',
    }));
    addEvent('control', 'warning', `Manual Fan Speed set to Level ${speed} (${FAN_SPEED_RPM_MAP[speed]} RPM)`, 'Automatic adaptive control bypassed.');
  }, [addEvent]);

  // Set Control Mode
  const setControlMode = useCallback((mode: ControlMode) => {
    setFanState(prev => ({
      ...prev,
      controlMode: mode,
    }));
    addEvent('control', 'info', `Operating Mode switched to: ${mode.toUpperCase()}`);
  }, [addEvent]);

  // Set Airflow Direction
  const setAirflowDirection = useCallback((direction: AirflowDirection) => {
    setFanState(prev => ({
      ...prev,
      airflowDirection: direction,
    }));
    addEvent('control', 'info', `Airflow Direction set to: ${direction === 'forward' ? 'Forward (Downdraft Cooling)' : 'Reverse (Updraft Destratification)'}`);
  }, [addEvent]);

  // Manual Temperature Override
  const setTemperature = useCallback((newTemp: number) => {
    const clamped = Math.max(16, Math.min(42, Number(newTemp.toFixed(1))));
    setRoomState(prev => ({
      ...prev,
      temperature: clamped,
      heatIndex: calculateHeatIndex(clamped, prev.humidity),
    }));
  }, []);

  // Manual Humidity Override
  const setHumidity = useCallback((newHum: number) => {
    const clamped = Math.max(20, Math.min(95, Number(newHum.toFixed(1))));
    setRoomState(prev => ({
      ...prev,
      humidity: clamped,
      heatIndex: calculateHeatIndex(prev.temperature, clamped),
    }));
  }, []);

  // Add Occupant
  const addPerson = useCallback(() => {
    setRoomState(prev => {
      const count = prev.occupancyCount + 1;
      return {
        ...prev,
        occupancyCount: count,
        isOccupied: true,
        lastOccupancyChangeTimestamp: stateRef.current.elapsedSeconds,
      };
    });
    stateRef.current.unoccupiedDurationSec = 0;
    addEvent('occupancy', 'info', `Person entered room (Occupancy: ${stateRef.current.roomState.occupancyCount + 1})`);
  }, [addEvent]);

  // Remove Occupant
  const removePerson = useCallback(() => {
    setRoomState(prev => {
      const count = Math.max(0, prev.occupancyCount - 1);
      const isOccupied = count > 0;
      return {
        ...prev,
        occupancyCount: count,
        isOccupied,
        lastOccupancyChangeTimestamp: stateRef.current.elapsedSeconds,
      };
    });
    if (stateRef.current.roomState.occupancyCount - 1 <= 0) {
      stateRef.current.unoccupiedDurationSec = 0;
      addEvent('occupancy', 'warning', 'All occupants left room. Occupancy countdown timer started.');
    } else {
      addEvent('occupancy', 'info', `Person left room (Remaining: ${stateRef.current.roomState.occupancyCount - 1})`);
    }
  }, [addEvent]);

  // Reset Simulation to default state
  const resetSimulation = useCallback(() => {
    const initRoom = createInitialRoomState();
    const initPower = createInitialPowerMetrics();
    const initBaseline = createInitialBaselineMetrics(config);
    const initComparison = compareEnergyStrategies(initPower, initBaseline);

    setRoomState(initRoom);
    setFanState({
      currentSpeed: 3,
      targetSpeed: 3,
      rpm: FAN_SPEED_RPM_MAP[3],
      airflowDirection: 'forward',
      controlMode: 'auto',
      ratedPowerWatts: config.fanRatedPowerBLDC,
      isOscillating: false,
      motorType: 'BLDC',
    });
    setPowerMetrics(initPower);
    setBaselineMetrics(initBaseline);
    setEnergyComparison(initComparison);
    setElapsedSeconds(0);
    setEvents(INITIAL_EVENTS);
    setHistory([]);
    setDemoActive(false);
    stateRef.current.unoccupiedDurationSec = 0;
    stateRef.current.lastSpeed = 3;

    addEvent('system', 'info', 'Simulation reset to baseline conditions.');
  }, [config, addEvent]);

  // Interactive Guided Demo
  const startGuidedDemo = useCallback(() => {
    resetSimulation();
    setDemoActive(true);
    setDemoStep(1);
    setDemoMessage('Step 1: Starting with a warm, occupied room (29°C, 65% RH). Notice fan operating at Speed 3.');
  }, [resetSimulation]);

  const nextDemoStep = useCallback(() => {
    const step = demoStep + 1;
    setDemoStep(step);

    if (step === 2) {
      // Simulate temperature rise
      setTemperature(32.5);
      setHumidity(70);
      setDemoMessage('Step 2: Temperature rises to 32.5°C with 70% humidity. Watch the Adaptive Controller step up to Level 5 for maximum cooling!');
      addEvent('comfort', 'warning', 'Solar heat ingress simulated (Room temp surged to 32.5°C).');
    } else if (step === 3) {
      // Occupants leave
      setRoomState(prev => ({ ...prev, occupancyCount: 0, isOccupied: false }));
      stateRef.current.unoccupiedDurationSec = config.occupancyTimeoutSec + 5;
      setDemoMessage('Step 3: Occupants vacate the room. After the safety window, the Adaptive Controller drops to Standby (0.8W) while baseline continues wasting 45W.');
      addEvent('occupancy', 'warning', 'Occupants left room. Auto-eco standby engaged.');
    } else if (step === 4) {
      // Room cools down and occupant returns
      setTemperature(24.0);
      setHumidity(50);
      setRoomState(prev => ({ ...prev, occupancyCount: 1, isOccupied: true }));
      stateRef.current.unoccupiedDurationSec = 0;
      setDemoMessage('Step 4: Occupant returns in a cool room (24°C). System maintains gentle circulation (Level 1, ~3.5W). Explore charts and analytics!');
      addEvent('comfort', 'info', 'Occupant returned to comfortable room.');
    } else {
      setDemoActive(false);
      setDemoStep(0);
      setDemoMessage('');
      addEvent('system', 'success', 'Interactive guided demonstration completed.');
    }
  }, [demoStep, setTemperature, setHumidity, config.occupancyTimeoutSec, addEvent]);

  // Tick execution
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const cur = stateRef.current;
      const dtSec = cur.timeMultiplier; // Step size proportional to speedup

      // Update occupancy timer
      let unocc = cur.unoccupiedDurationSec;
      if (!cur.roomState.isOccupied) {
        unocc += dtSec;
      } else {
        unocc = 0;
      }
      cur.unoccupiedDurationSec = unocc;

      const context: ControllerContext = {
        lastDecisionSpeed: cur.fanState.currentSpeed,
        lastDecisionTimeSec: cur.elapsedSeconds,
        unoccupiedDurationSec: unocc,
      };

      // 1. Evaluate Controller Recommendation
      const rec = evaluateAdaptiveRecommendation(
        cur.roomState,
        cur.fanState,
        cur.config,
        context,
        cur.elapsedSeconds + dtSec
      );
      setRecommendation(rec);

      // 2. Apply Speed Change if in Auto Mode
      let newFanState = { ...cur.fanState };
      if (cur.fanState.controlMode === 'auto' || cur.fanState.controlMode === 'eco') {
        if (rec.recommendedSpeed !== cur.lastSpeed) {
          newFanState = {
            ...newFanState,
            currentSpeed: rec.recommendedSpeed,
            targetSpeed: rec.recommendedSpeed,
            rpm: FAN_SPEED_RPM_MAP[rec.recommendedSpeed],
            airflowDirection: rec.recommendedDirection,
          };
          addEvent(
            'control',
            'success',
            `Fan speed adjusted: Speed ${cur.lastSpeed} → ${rec.recommendedSpeed}`,
            rec.reason
          );
          cur.lastSpeed = rec.recommendedSpeed;
        }
      }
      setFanState(newFanState);

      // 3. Evolve Room Environment Physics
      const newRoom = updateRoomEnvironment(cur.roomState, newFanState, cur.config, dtSec);
      setRoomState(newRoom);

      // 4. Update Power & Energy Integrals
      const newAdaptivePower = updateAdaptivePowerMetrics(
        cur.powerMetrics,
        newFanState.currentSpeed,
        cur.config.fanRatedPowerBLDC,
        newRoom.isOccupied,
        dtSec,
        cur.config.electricityRatePerKwh
      );
      setPowerMetrics(newAdaptivePower);

      const isIdentical = cur.config.baselineComparisonMode === 'identical_fan';
      const baselineRatedW = isIdentical ? cur.config.fanRatedPowerBLDC : cur.config.fanRatedPowerBaseline;
      const baselineMotor: 'BLDC' | 'Induction' = isIdentical ? 'BLDC' : 'Induction';

      const newBaseline = updateBaselineMetrics(
        cur.baselineMetrics,
        cur.config.baselineSpeed,
        baselineRatedW,
        baselineMotor,
        cur.config.baselineComparisonMode,
        dtSec,
        cur.config.electricityRatePerKwh
      );
      setBaselineMetrics(newBaseline);

      // 5. Compare Strategies
      const comparison = compareEnergyStrategies(newAdaptivePower, newBaseline);
      setEnergyComparison(comparison);

      // 6. Update Elapsed Time
      const newElapsed = cur.elapsedSeconds + dtSec;
      setElapsedSeconds(newElapsed);

      // 7. Record History point every 2-4 simulated seconds
      if (newElapsed % 2 === 0) {
        setHistory(prev => [
          ...prev.slice(-90), // Keep last 90 datapoints for chart rendering
          {
            timeSec: newElapsed,
            temperature: newRoom.temperature,
            humidity: newRoom.humidity,
            occupancy: newRoom.occupancyCount,
            adaptiveSpeed: newFanState.currentSpeed,
            baselineSpeed: cur.config.baselineSpeed,
            adaptivePowerW: newAdaptivePower.instantaneousPowerWatts,
            baselinePowerW: newBaseline.instantaneousPowerWatts,
            adaptiveEnergyWh: newAdaptivePower.cumulativeEnergyWh,
            baselineEnergyWh: newBaseline.cumulativeEnergyWh,
            savedEnergyWh: comparison.energySavedWh,
            perceivedTempC: newRoom.apparentComfortTemp,
          },
        ]);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, addEvent]);

  return {
    config,
    updateConfig,
    isRunning,
    setIsRunning,
    timeMultiplier,
    setTimeMultiplier,
    elapsedSeconds,
    formattedTime: formatSimulatedTime(elapsedSeconds),
    roomState,
    fanState,
    powerMetrics,
    baselineMetrics,
    energyComparison,
    recommendation,
    events,
    history,
    // Actions
    setTemperature,
    setHumidity,
    addPerson,
    removePerson,
    setManualFanSpeed,
    setControlMode,
    setAirflowDirection,
    resetSimulation,
    // Guided Demo
    demoActive,
    demoStep,
    demoMessage,
    startGuidedDemo,
    nextDemoStep,
    cancelDemo: () => setDemoActive(false),
  };
}
