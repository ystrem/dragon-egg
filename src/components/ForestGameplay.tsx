import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PavlikCustomization, PlayerSlot } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { ArrowUp, Footprints, Flame, ShieldAlert, Heart, Compass } from 'lucide-react';
import { NinjaPavlikArt } from './art/NinjaPavlikArt';

interface ForestGameplayProps {
  pavlikCustom: PavlikCustomization;
  slots: PlayerSlot[];
  onReachCabin: () => void;
}

export const ForestGameplay: React.FC<ForestGameplayProps> = ({
  pavlikCustom,
  slots,
  onReachCabin,
}) => {
  const [distance, setDistance] = useState(1500); // 1500m down to 0m
  const [health, setHealth] = useState(100);
  const [pavlikX, setPavlikX] = useState(150);
  const [pavlikY, setPavlikY] = useState(250);
  const [activeTraps, setActiveTraps] = useState<{ id: number; x: number; y: number; active: boolean }[]>([]);
  const [activeLeg, setActiveLeg] = useState<'LEFT' | 'RIGHT'>('LEFT');
  const [isWalking, setIsWalking] = useState(false);
  const [step3dTransform, setStep3dTransform] = useState('');
  const [logMessage, setLogMessage] = useState<string>(
    'Vstoupil jsi do hustého, tichého Praprapralesa. Sleduj zářící rudou šipku!'
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Generate random Thorny Vine Traps (Šlahouny) in forest
  useEffect(() => {
    const traps = [];
    for (let i = 0; i < 15; i++) {
      traps.push({
        id: i,
        x: Math.floor(Math.random() * 600) + 100,
        y: Math.floor(Math.random() * 200) + 150,
        active: true,
      });
    }
    setActiveTraps(traps);
  }, []);

  // Step action (Křup sound + distance reduction)
  const takeStep = useCallback(
    (dx: number, dy: number) => {
      soundEngine.playHeavyStep(false);

      // Trigger 3D camera impact & leg step swing
      setIsWalking(true);
      setActiveLeg((prev) => (prev === 'LEFT' ? 'RIGHT' : 'LEFT'));
      setStep3dTransform('perspective(1000px) rotateX(6deg) translateZ(20px) scale(1.02)');
      setTimeout(() => {
        setStep3dTransform('');
        setIsWalking(false);
      }, 200);

      setPavlikX((prevX) => Math.max(50, Math.min(850, prevX + dx)));
      setPavlikY((prevY) => Math.max(120, Math.min(380, prevY + dy)));

      const stepLen = Math.abs(dx) + Math.abs(dy);
      const nextDist = Math.max(0, distance - stepLen);
      setDistance(nextDist);

      if (nextDist === 0) {
        soundEngine.playClick();
        onReachCabin();
      }

      // Check collision with Šlahouny (thorny roots)
      const curX = pavlikX + dx;
      const curY = pavlikY + dy;

      activeTraps.forEach((trap) => {
        if (trap.active) {
          const distToTrap = Math.hypot(curX - trap.x, curY - trap.y);
          if (distToTrap < 25) {
            soundEngine.playTrapHurt();
            setHealth((hp) => Math.max(10, hp - 12));
            setLogMessage('Pozor! Ze tmy vyletěl trnitý šlahoun! Pavlík ztratil 12 HP.');
            // Deactivate trap after hit
            setActiveTraps((prev) =>
              prev.map((t) => (t.id === trap.id ? { ...t, active: false } : t))
            );
          }
        }
      });
    },
    [pavlikX, pavlikY, activeTraps, onReachCabin]
  );

  // Keyboard Navigation Support (WASD / Arrows)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') takeStep(0, -12);
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') takeStep(0, 12);
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') takeStep(-12, 0);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') takeStep(12, 0);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [takeStep]);

  // Render Forest & Red Arrow HUD on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Deep Forest Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#021810');
    bgGrad.addColorStop(1, '#010b07');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Trees & Canopy Silhouette
    ctx.fillStyle = '#032c1c';
    for (let t = 0; t < 12; t++) {
      const tx = t * 85 + 20;
      ctx.beginPath();
      ctx.moveTo(tx, height);
      ctx.lineTo(tx + 30, 80);
      ctx.lineTo(tx + 60, height);
      ctx.fill();
    }

    // Path ground
    ctx.fillStyle = '#0f291e';
    ctx.beginPath();
    ctx.ellipse(width / 2, height - 80, 420, 140, 0, 0, Math.PI * 2);
    ctx.fill();

    // Render Šlahouny (Thorny Roots)
    activeTraps.forEach((trap) => {
      if (trap.active) {
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(trap.x - 10, trap.y + 10);
        ctx.quadraticCurveTo(trap.x, trap.y - 15, trap.x + 10, trap.y + 10);
        ctx.stroke();

        // Thorns
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(trap.x, trap.y - 10, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Render Pavlík Hero
    ctx.save();
    ctx.translate(pavlikX, pavlikY);

    // Suit color fill
    const suitCol =
      pavlikCustom.suitColor === 'Červená'
        ? '#dc2626'
        : pavlikCustom.suitColor === 'Žlutá'
        ? '#eab308'
        : pavlikCustom.suitColor === 'Oranžová'
        ? '#f97316'
        : '#18181b';

    ctx.fillStyle = suitCol;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(0, -18, 10, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = pavlikCustom.eyeColor === 'Rudá' ? '#ef4444' : '#3b82f6';
    ctx.fillRect(-4, -20, 3, 2);
    ctx.fillRect(2, -20, 3, 2);

    ctx.restore();

    // RENDER RED ARROW HUD ABOVE PAVLÍK
    const proximityRatio = (1500 - distance) / 1500; // 0 to 1
    const arrowSize = 16 + proximityRatio * 24; // Grows from 16px up to 40px!
    const arrowGlowBlur = 8 + proximityRatio * 20;

    const arrowX = pavlikX;
    const arrowY = pavlikY - 45 - proximityRatio * 15;

    ctx.save();
    ctx.translate(arrowX, arrowY);

    // Red Arrow Glow
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = arrowGlowBlur;

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    // Arrow pointing forward/right towards cabin
    ctx.moveTo(0, -arrowSize);
    ctx.lineTo(arrowSize * 0.8, arrowSize * 0.5);
    ctx.lineTo(arrowSize * 0.3, arrowSize * 0.5);
    ctx.lineTo(arrowSize * 0.3, arrowSize);
    ctx.lineTo(-arrowSize * 0.3, arrowSize);
    ctx.lineTo(-arrowSize * 0.3, arrowSize * 0.5);
    ctx.lineTo(-arrowSize * 0.8, arrowSize * 0.5);
    ctx.closePath();
    ctx.fill();

    // Distance Label inside or above arrow
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${distance} m`, 0, -arrowSize - 6);

    ctx.restore();

    // Distant Old Tilted Cabin visible in background near 0m
    if (distance < 150) {
      const cabinX = width - 120;
      const cabinY = height / 2 - 20;

      ctx.save();
      ctx.translate(cabinX, cabinY);
      ctx.rotate(-0.15); // Tilted cabin!

      ctx.fillStyle = '#451a03';
      ctx.fillRect(0, 0, 80, 70);

      // Roof
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(40, -35);
      ctx.lineTo(90, 0);
      ctx.fill();

      // Door
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(25, 30, 25, 40);

      ctx.restore();
    }
  }, [pavlikX, pavlikY, distance, activeTraps, pavlikCustom]);

  return (
    <div className="relative w-full h-full min-h-[600px] bg-[#050505] text-white flex flex-col items-center justify-between p-4 font-sans select-none overflow-hidden">
      {/* Ambient Magma Atmosphere Gradients */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-red-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-orange-900/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Top HUD Stats Bar */}
      <div className="w-full max-w-4xl bg-black/40 backdrop-blur-xl border border-white/10 p-3 rounded-2xl flex items-center justify-between gap-4 z-10">
        {/* Pavlík HP */}
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-500 fill-red-500 animate-pulse" />
          <div className="flex flex-col">
            <span className="text-[10px] text-zinc-400 font-mono uppercase">Pavlík Životy</span>
            <span className="text-sm font-bold text-red-400">{health} / 100 HP</span>
          </div>
        </div>

        {/* Distance Proximity Indicator */}
        <div className="flex items-center gap-3 bg-red-950/40 backdrop-blur-md px-4 py-1.5 rounded-xl border border-red-500/30">
          <Compass className="w-5 h-5 text-red-500 animate-spin" />
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-red-300 font-mono uppercase">Vzdálenost k chatě</span>
            <span className="text-base font-black text-white font-mono">{distance} m</span>
          </div>
        </div>

        {/* Dragon Allies */}
        <div className="hidden sm:flex items-center gap-3 text-xs text-zinc-400 font-mono">
          <span className="flex items-center gap-1 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-slate-100" /> Mapata
          </span>
          <span className="flex items-center gap-1 text-red-400">
            <span className="w-2 h-2 rounded-full bg-red-500" /> Ohnivák
          </span>
        </div>
      </div>

      {/* Main Game Forest Canvas */}
      <div
        style={{ transform: step3dTransform, transition: 'transform 0.15s ease-out' }}
        className="relative w-full max-w-4xl my-3 flex flex-col items-center z-10"
      >
        <canvas
          ref={canvasRef}
          width={900}
          height={420}
          className="w-full h-auto aspect-[15/7] bg-black/60 backdrop-blur-md rounded-2xl border border-white/10 shadow-2xl"
        />

        {/* 3D Ninja Pavlík Character Overlay with Animated Legs & Tabi Boots */}
        <div
          className="absolute pointer-events-none transition-all duration-150 transform -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${(pavlikX / 900) * 100}%`,
            top: `${(pavlikY / 420) * 100}%`,
          }}
        >
          <NinjaPavlikArt
            custom={pavlikCustom}
            size="md"
            pose={isWalking ? 'walking' : 'idle'}
            isWalking={isWalking}
            activeLeg={activeLeg}
          />
        </div>

        {/* Onscreen Touch / Step Navigation Pad */}
        <div className="mt-3 flex items-center justify-center gap-2">
          <button
            onClick={() => takeStep(-15, 0)}
            className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-xs font-bold font-mono transition backdrop-blur-md"
          >
            ← Vlevo
          </button>
          <button
            onClick={() => takeStep(0, -15)}
            className="p-3 bg-red-600/80 hover:bg-red-600 border border-red-500 text-white rounded-xl text-xs font-bold font-mono transition flex items-center gap-1 shadow-lg backdrop-blur-md"
          >
            <Footprints className="w-4 h-4 text-white" />
            <span>KROK VPRAD (KŘUP!)</span>
          </button>
          <button
            onClick={() => takeStep(15, 0)}
            className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-xs font-bold font-mono transition backdrop-blur-md"
          >
            Vpravo →
          </button>
        </div>
      </div>

      {/* Log Message Footer */}
      <div className="w-full max-w-4xl bg-black/40 backdrop-blur-xl border border-white/10 p-3 rounded-xl text-center z-10">
        <p className="text-xs text-emerald-300 font-mono tracking-wide">{logMessage}</p>
      </div>
    </div>
  );
};
