import React, { useEffect, useRef } from 'react';
import {
  FanSpeedLevel,
  AirflowDirection,
  RoomState,
  FanState
} from '../../types/simulation';
import { Users, User, ArrowDown, ArrowUp, Thermometer, Droplets, Wind, Sparkles } from 'lucide-react';

interface VirtualRoomCanvasProps {
  roomState: RoomState;
  fanState: FanState;
}

export const VirtualRoomCanvas: React.FC<VirtualRoomCanvasProps> = ({
  roomState,
  fanState,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fanRotationRef = useRef<number>(0);
  const animationFrameRef = useRef<number | null>(null);

  // Particles for airflow streamlines
  const particlesRef = useRef<Array<{
    x: number;
    y: number;
    speed: number;
    length: number;
    alpha: number;
    spread: number;
  }>>([]);

  // Initialize airflow particles
  useEffect(() => {
    const particles = [];
    for (let i = 0; i < 45; i++) {
      particles.push({
        x: 200 + Math.random() * 200,
        y: 80 + Math.random() * 240,
        speed: 1.5 + Math.random() * 2,
        length: 12 + Math.random() * 20,
        alpha: 0.2 + Math.random() * 0.6,
        spread: (Math.random() - 0.5) * 0.8,
      });
    }
    particlesRef.current = particles;
  }, []);

  // Smooth Canvas Render Loop for Fan Rotation & Streamline Particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = performance.now();

    const render = (time: number) => {
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const fanY = 85;

      ctx.clearRect(0, 0, width, height);

      // Speed in revolutions per second
      const rps = (fanState.rpm / 60);
      const directionMultiplier = fanState.airflowDirection === 'forward' ? 1 : -1;
      fanRotationRef.current += rps * Math.PI * 2 * dt * directionMultiplier;

      // 1. Draw Airflow Streamline Particles (if fan is running)
      if (fanState.currentSpeed > 0) {
        const speedScale = fanState.currentSpeed * 1.35;
        const isForward = fanState.airflowDirection === 'forward';

        ctx.save();
        particlesRef.current.forEach(p => {
          if (isForward) {
            // Downdraft: particles stream from fan down to floor and curve outwards
            p.y += p.speed * speedScale * 45 * dt;
            p.x += p.spread * (p.y / height) * 30 * dt;
            if (p.y > height - 40) {
              p.y = fanY + 15;
              p.x = centerX + (Math.random() - 0.5) * 120;
            }
          } else {
            // Reverse Updraft: particles stream from floor upwards toward fan
            p.y -= p.speed * speedScale * 45 * dt;
            p.x -= p.spread * (1 - p.y / height) * 20 * dt;
            if (p.y < fanY + 10) {
              p.y = height - 50;
              p.x = centerX + (Math.random() - 0.5) * 220;
            }
          }

          // Gradient color: Cyan for fresh cool airflow, amber if room is hot
          const isHot = roomState.temperature >= 29;
          const strokeColor = isHot
            ? `rgba(251, 191, 36, ${p.alpha * 0.7})`
            : `rgba(6, 182, 212, ${p.alpha * 0.8})`;

          ctx.beginPath();
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = 1.8;
          ctx.lineCap = 'round';
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.spread * 4, isForward ? p.y + p.length : p.y - p.length);
          ctx.stroke();
        });
        ctx.restore();
      }

      // 2. Draw Fan Mounting Downrod
      ctx.save();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(centerX, 0);
      ctx.lineTo(centerX, fanY);
      ctx.stroke();

      // Ceiling canopy mount
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.ellipse(centerX, 10, 26, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Fan Motor Housing
      const motorGrad = ctx.createRadialGradient(centerX, fanY, 4, centerX, fanY, 24);
      motorGrad.addColorStop(0, '#38BDF8');
      motorGrad.addColorStop(0.3, '#1E293B');
      motorGrad.addColorStop(1, '#0F172A');
      ctx.fillStyle = motorGrad;
      ctx.beginPath();
      ctx.ellipse(centerX, fanY, 24, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#06B6D4';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 3. Draw Rotating Fan Blades (3-Blade Aerodynamic Ceiling Fan)
      const numBlades = 3;
      const bladeLength = 115;
      const bladeWidth = 24;
      const rotationAngle = fanRotationRef.current;

      ctx.translate(centerX, fanY);

      for (let i = 0; i < numBlades; i++) {
        const angle = rotationAngle + (i * (Math.PI * 2)) / numBlades;
        ctx.save();
        ctx.rotate(angle);

        // Blade perspective squashing for 2.5D ceiling view
        ctx.scale(1, 0.45);

        // Blade Path (tapered aerodynamic profile)
        ctx.beginPath();
        ctx.moveTo(14, -bladeWidth / 4);
        ctx.quadraticCurveTo(bladeLength * 0.5, -bladeWidth / 2, bladeLength, -bladeWidth / 3);
        ctx.quadraticCurveTo(bladeLength + 8, 0, bladeLength, bladeWidth / 3);
        ctx.quadraticCurveTo(bladeLength * 0.5, bladeWidth / 2, 14, bladeWidth / 4);
        ctx.closePath();

        const bladeGrad = ctx.createLinearGradient(0, 0, bladeLength, 0);
        bladeGrad.addColorStop(0, '#1E293B');
        bladeGrad.addColorStop(0.6, '#334155');
        bladeGrad.addColorStop(1, '#475569');
        ctx.fillStyle = bladeGrad;
        ctx.fill();

        ctx.strokeStyle = 'rgba(6, 182, 212, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
      }

      // Center Hub Cap with BLDC Glow
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = fanState.currentSpeed > 0 ? '#06B6D4' : '#64748B';
      ctx.fill();

      ctx.restore();

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [fanState, roomState]);

  // Determine thermal background tint (cool cyan -> warm orange)
  const tempRatio = Math.max(0, Math.min(1, (roomState.temperature - 20) / 15));
  const thermalGlowStyle = {
    background: `radial-gradient(ellipse at 50% 20%, rgba(${Math.round(6 + tempRatio * 240)}, ${Math.round(182 - tempRatio * 100)}, ${Math.round(212 - tempRatio * 180)}, 0.14) 0%, transparent 70%)`,
  };

  return (
    <div className="relative w-full rounded-2xl glass-panel border border-slate-700/60 overflow-hidden shadow-2xl p-4 sm:p-6">
      {/* Background Room Layout Layer */}
      <div className="absolute inset-0 pointer-events-none" style={thermalGlowStyle} />

      {/* Room Architectural Header Overlay */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-sm sm:text-base font-bold text-white tracking-wide">
              Virtual Room Simulation Environment
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
              30m³ Test Chamber
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Real-time thermal rendering, fluid airflow streamlines, and occupant presence
          </p>
        </div>

        {/* Live Thermal Badges */}
        <div className="flex items-center space-x-2 sm:space-x-3 text-xs">
          <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-navy-950/80 border border-slate-700/70">
            <Thermometer className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">Dry-Bulb:</span>
            <span className="font-bold font-mono text-white">{roomState.temperature.toFixed(1)}°C</span>
          </div>

          <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-navy-950/80 border border-slate-700/70">
            <Droplets className="w-3.5 h-3.5 text-sky-400" />
            <span className="text-slate-400">RH:</span>
            <span className="font-bold font-mono text-white">{roomState.humidity.toFixed(0)}%</span>
          </div>

          <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-navy-950/80 border border-slate-700/70">
            <Wind className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Air Velocity:</span>
            <span className="font-bold font-mono text-emerald-300">{roomState.airVelocityMps.toFixed(2)} m/s</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="relative w-full h-[340px] sm:h-[400px] rounded-xl bg-gradient-to-b from-navy-900 via-navy-950 to-[#050914] border border-slate-800/80 overflow-hidden flex flex-col justify-between p-4">
        {/* Architectural Room Elements: Window on left, artwork on right, floorboard at bottom */}
        <div className="absolute top-12 left-6 w-20 h-32 rounded-lg border-2 border-slate-700/80 bg-gradient-to-b from-sky-900/30 to-blue-950/40 p-1 flex flex-col justify-between shadow-inner">
          <div className="w-full h-1/2 border-b border-slate-700/60" />
          <div className="text-[9px] text-center text-slate-500 font-mono">Exterior</div>
        </div>

        <div className="absolute top-14 right-6 w-24 h-20 rounded-md border border-slate-700/60 bg-navy-850/40 p-2 text-right">
          <div className="text-[8px] font-mono text-cyan-400/80 tracking-widest uppercase">AIRFLOW LAB</div>
          <div className="text-[10px] text-slate-400 font-sans">Sensor Node A</div>
        </div>

        {/* Floor Line & Ground */}
        <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-slate-900 via-navy-950 to-transparent border-t border-slate-800/70 flex items-end justify-between px-8 pb-2">
          <div className="text-[10px] font-mono text-slate-600">Occupant Zone (1.2m Height)</div>
          <div className="text-[10px] font-mono text-slate-600">Ground Boundary Layer</div>
        </div>

        {/* Canvas for Fan Blades and Streamlines */}
        <canvas
          ref={canvasRef}
          width={600}
          height={380}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Dynamic Airflow Mode Callout Indicator */}
        <div className="relative z-20 flex justify-between items-start">
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-navy-900/90 border border-cyan-500/30 shadow-lg text-xs">
            <div className={`p-1 rounded-lg ${fanState.airflowDirection === 'forward' ? 'bg-cyan-500/20 text-cyan-300' : 'bg-purple-500/20 text-purple-300'}`}>
              {fanState.airflowDirection === 'forward' ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />}
            </div>
            <div>
              <div className="font-semibold text-white">
                {fanState.airflowDirection === 'forward' ? 'Downdraft Direct Cooling' : 'Reverse Updraft Destratification'}
              </div>
              <div className="text-[10px] text-slate-400">
                {fanState.currentSpeed === 0 ? 'Fan Stopped (Standby 0.8W)' : `Operating at Level ${fanState.currentSpeed} (${fanState.rpm} RPM)`}
              </div>
            </div>
          </div>

          {/* Perceived Apparent Comfort Callout */}
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-navy-900/90 border border-emerald-500/30 shadow-lg text-xs">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
            <div>
              <div className="font-semibold text-emerald-300">
                Perceived Comfort: {roomState.apparentComfortTemp.toFixed(1)}°C
              </div>
              <div className="text-[10px] text-slate-400">
                {roomState.airVelocityMps > 0.1
                  ? `Wind chill reduces effective heat by ~${(roomState.heatIndex - roomState.apparentComfortTemp).toFixed(1)}°C`
                  : 'Minimal air movement in still room'}
              </div>
            </div>
          </div>
        </div>

        {/* Human Occupants Layer at Occupant Zone */}
        <div className="relative z-20 flex justify-center items-end space-x-8 mb-4">
          {roomState.occupancyCount === 0 ? (
            <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-900/80 border border-dashed border-slate-700 text-slate-400 text-xs">
              <Users className="w-6 h-6 text-slate-500 mb-1" />
              <span>Room Vacant (0 Occupants)</span>
              <span className="text-[10px] text-cyan-400 mt-0.5">Energy Saver Standby Engaged</span>
            </div>
          ) : (
            Array.from({ length: Math.min(4, roomState.occupancyCount) }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center animate-fade-in group cursor-pointer"
                title={`Occupant ${idx + 1}: Perceived Apparent Temp ${roomState.apparentComfortTemp}°C`}
              >
                {/* Comfort Speech Bubble */}
                <div className="mb-1.5 px-2 py-0.5 rounded-md bg-navy-900/95 border border-cyan-400/40 text-[10px] font-mono text-cyan-300 shadow-md">
                  {roomState.apparentComfortTemp <= 23
                    ? 'Chilly ❄️'
                    : roomState.apparentComfortTemp <= 26.5
                    ? 'Comfortable ✨'
                    : roomState.apparentComfortTemp <= 29
                    ? 'Warm ☀️'
                    : 'Hot 🔥'}
                </div>

                {/* Stylized Avatar Body */}
                <div className="relative p-2.5 rounded-2xl bg-gradient-to-b from-cyan-600/30 to-blue-700/40 border border-cyan-400/40 shadow-glow-cyan text-cyan-200">
                  <User className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-300" />
                  {/* Sensible Heat Aura */}
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" title="Sensible heat emission ~85W" />
                </div>
                <div className="text-[10px] font-mono text-slate-400 mt-1">Occupant #{idx + 1}</div>
              </div>
            ))
          )}

          {roomState.occupancyCount > 4 && (
            <div className="flex items-center text-xs font-mono text-cyan-400 bg-navy-900/90 px-2 py-1 rounded-lg border border-cyan-500/30">
              +{roomState.occupancyCount - 4} more
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
