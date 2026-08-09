import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Volume2, VolumeX, Play, SkipForward } from 'lucide-react';
import { MapataDragonArt } from './art/MapataDragonArt';

interface CinematicCutsceneProps {
  onComplete: () => void;
  volume: number;
}

export const CinematicCutscene: React.FC<CinematicCutsceneProps> = ({ onComplete, volume }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sceneStage, setSceneStage] = useState<'KIDNAPPING' | 'DRAGON_RAGE'>('KIDNAPPING');
  const [subtitle, setSubtitle] = useState<string>('Půlnoc... Skalnatá plošina pod úplňkem.');
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isRoaring, setIsRoaring] = useState(false);

  // Animation frame state references
  const frameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    soundEngine.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    startTimeRef.current = Date.now();

    // Sound effect triggers flags
    let portalSnapPlayed = false;
    let dragonLandPlayed = false;
    let dragonRoarPlayed = false;

    const render = () => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const width = canvas.width;
      const height = canvas.height;

      // Clear Canvas
      ctx.clearRect(0, 0, width, height);

      // Night sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#040714');
      skyGrad.addColorStop(0.6, '#0b132b');
      skyGrad.addColorStop(1, '#1c2541');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Draw Full Moon
      const moonX = width * 0.8;
      const moonY = height * 0.25;
      const moonRadius = 45;

      // Moon glow
      const moonGlow = ctx.createRadialGradient(moonX, moonY, moonRadius * 0.5, moonX, moonY, moonRadius * 3);
      moonGlow.addColorStop(0, 'rgba(230, 240, 255, 0.9)');
      moonGlow.addColorStop(0.3, 'rgba(180, 210, 255, 0.3)');
      moonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonRadius * 3, 0, Math.PI * 2);
      ctx.fill();

      // Moon body
      ctx.fillStyle = '#f0f4f8';
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
      ctx.fill();

      // Moon craters
      ctx.fillStyle = '#d0d7de';
      ctx.beginPath();
      ctx.arc(moonX - 10, moonY - 12, 8, 0, Math.PI * 2);
      ctx.arc(moonX + 15, moonY + 8, 12, 0, Math.PI * 2);
      ctx.arc(moonX - 8, moonY + 18, 6, 0, Math.PI * 2);
      ctx.fill();

      // Distant stars twinkling
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 40; i++) {
        const sx = (Math.sin(i * 99 + elapsed * 0.5) * 0.5 + 0.5) * width;
        const sy = (Math.cos(i * 33) * 0.5 + 0.5) * (height * 0.5);
        const alpha = Math.sin(elapsed * 2 + i) * 0.4 + 0.6;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.globalAlpha = 1.0;

      // Rocky plateau ground
      const groundY = height * 0.72;
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.moveTo(0, groundY + 20);
      ctx.lineTo(width * 0.2, groundY);
      ctx.lineTo(width * 0.5, groundY + 10);
      ctx.lineTo(width * 0.8, groundY - 10);
      ctx.lineTo(width, groundY + 15);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      // Rocks highlights
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(width * 0.1, groundY + 10);
      ctx.lineTo(width * 0.15, groundY + 40);
      ctx.moveTo(width * 0.4, groundY + 15);
      ctx.lineTo(width * 0.45, groundY + 50);
      ctx.stroke();

      // SCENE 1: KIDNAPPING (0s to 12s)
      if (sceneStage === 'KIDNAPPING') {
        if (elapsed < 3.5) {
          setSubtitle('Kamera sleduje 9 rytířů v rudé zbroji – hubení s dlouhýma nohama a masivními pažemi.');
        } else if (elapsed < 8) {
          setSubtitle('Nesou malé černé dračí vejce. Před nimi se otevírá plamenný magmový portál!');
        } else {
          setSubtitle('Rytíři vpochodují do portálu. Portál se s hlasitým lupnutím zhroutí a zmizí...');
        }

        // Magma Portal state
        const portalX = width * 0.65;
        const portalY = groundY - 60;
        const portalOpen = Math.min(1, Math.max(0, (elapsed - 2.5) / 1.5));
        const portalClosing = elapsed > 9.5;
        const portalScale = portalClosing ? Math.max(0, 1 - (elapsed - 9.5) / 0.5) : portalOpen;

        if (portalClosing && !portalSnapPlayed) {
          portalSnapPlayed = true;
          soundEngine.playPortalCollapse();
        }

        // Render Magma Portal if open
        if (portalScale > 0) {
          ctx.save();
          ctx.translate(portalX, portalY);
          ctx.scale(portalScale, portalScale);

          // Magma glow
          const pGlow = ctx.createRadialGradient(0, 0, 10, 0, 0, 90);
          pGlow.addColorStop(0, '#ff3300');
          pGlow.addColorStop(0.5, 'rgba(255, 100, 0, 0.6)');
          pGlow.addColorStop(1, 'rgba(255, 0, 0, 0)');
          ctx.fillStyle = pGlow;
          ctx.beginPath();
          ctx.arc(0, 0, 90, 0, Math.PI * 2);
          ctx.fill();

          // Portal fissure shape
          ctx.fillStyle = '#ff1100';
          ctx.beginPath();
          ctx.ellipse(0, 0, 25, 70 + Math.sin(elapsed * 10) * 5, Math.PI / 12, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffee00';
          ctx.beginPath();
          ctx.ellipse(0, 0, 12, 50, Math.PI / 12, 0, Math.PI * 2);
          ctx.fill();

          // Sparks
          for (let sp = 0; sp < 12; sp++) {
            const spAng = (sp / 12) * Math.PI * 2 + elapsed * 3;
            const spDist = 30 + Math.sin(elapsed * 5 + sp) * 25;
            ctx.fillStyle = '#ffaa00';
            ctx.beginPath();
            ctx.arc(Math.cos(spAng) * spDist, Math.sin(spAng) * spDist, 3, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }

        // Scorched Earth ground mark after portal disappears
        if (elapsed > 9.8) {
          ctx.fillStyle = '#090809';
          ctx.beginPath();
          ctx.ellipse(portalX, groundY + 5, 50, 15, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Draw 9 Red Knights marching towards portal
        const knightProgress = elapsed / 10; // 0 to 1
        const startX = width * 0.1;
        const totalDistance = portalX - startX;

        // Knights disappear into portal one by one as they reach it
        for (let i = 0; i < 9; i++) {
          const knightX = startX + (totalDistance * knightProgress) - (i * 32);
          
          // Don't render if passed into portal
          if (knightX > portalX + 10) continue;

          // Human Knight coordinates with realistic walking cadence
          const humanBob = Math.abs(Math.sin(elapsed * 10 + i * 0.7)) * 2;
          const kY = groundY - 10 - humanBob;
          const stride = Math.sin(elapsed * 8 + i * 0.8);
          const leftLegAngle = stride * 0.45;  // ~25 degree human stride
          const rightLegAngle = -stride * 0.45;

          ctx.save();
          ctx.translate(knightX, kY);

          // Red Armor Color scheme
          const redArmor = '#dc2626';
          const darkRed = '#991b1b';
          const goldTrim = '#eab308';
          const steelGray = '#475569';

          // --- REALISTIC HUMAN LEGS (THIGH -> KNEE JOINT -> GREAVE SHIN -> SABATON FOOT) ---
          const drawHumanLeg = (angle: number, isLeft: boolean) => {
            const hipX = isLeft ? -5 : 5;
            const hipY = -24;
            const thighLen = 13;
            const shinLen = 13;

            // Natural Knee bend when swinging forward
            const kneeBend = angle > 0 ? angle * 0.8 : 0.15;
            const kneeX = hipX + Math.sin(angle) * thighLen;
            const kneeY = hipY + Math.cos(angle) * thighLen;

            const footX = kneeX + Math.sin(angle - kneeBend) * shinLen;
            const footY = kneeY + Math.cos(angle - kneeBend) * shinLen;

            // Thigh armor
            ctx.strokeStyle = darkRed;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(hipX, hipY);
            ctx.lineTo(kneeX, kneeY);
            ctx.stroke();

            // Knee Guard Cop
            ctx.fillStyle = goldTrim;
            ctx.beginPath();
            ctx.arc(kneeX, kneeY, 2.5, 0, Math.PI * 2);
            ctx.fill();

            // Shin Greave armor
            ctx.strokeStyle = redArmor;
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.moveTo(kneeX, kneeY);
            ctx.lineTo(footX, footY);
            ctx.stroke();

            // Sabaton Steel Boot
            ctx.fillStyle = steelGray;
            ctx.beginPath();
            ctx.fillRect(footX - 3, footY - 1, 8, 4);
          };

          // Draw back leg first, then front leg
          if (stride > 0) {
            drawHumanLeg(rightLegAngle, false);
            drawHumanLeg(leftLegAngle, true);
          } else {
            drawHumanLeg(leftLegAngle, true);
            drawHumanLeg(rightLegAngle, false);
          }

          // Human Torso & Crimson Plate Armor
          ctx.fillStyle = redArmor;
          ctx.fillRect(-8, -50, 16, 26);
          ctx.strokeStyle = '#450a0a';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(-8, -50, 16, 26);

          // Belt & Gold Rivets
          ctx.fillStyle = goldTrim;
          ctx.fillRect(-7, -26, 14, 3);
          ctx.fillRect(-5, -44, 2, 2);
          ctx.fillRect(3, -44, 2, 2);

          // Human Arms swinging in opposition to legs
          const armSwing = Math.sin(elapsed * 8 + i * 0.8 + Math.PI);
          ctx.strokeStyle = darkRed;
          ctx.lineWidth = 4.5;

          // Left Arm (holding shield)
          ctx.beginPath();
          ctx.moveTo(-10, -46);
          ctx.lineTo(-14 + armSwing * 4, -34);
          ctx.stroke();

          // Right Arm (holding short sword)
          ctx.beginPath();
          ctx.moveTo(10, -46);
          ctx.lineTo(14 - armSwing * 4, -34);
          ctx.stroke();

          // Shoulder Pauldrons
          ctx.fillStyle = darkRed;
          ctx.beginPath();
          ctx.arc(-10, -46, 6, 0, Math.PI * 2);
          ctx.arc(10, -46, 6, 0, Math.PI * 2);
          ctx.fill();

          // Shield on left arm
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath();
          ctx.arc(-12 + armSwing * 3, -38, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = goldTrim;
          ctx.lineWidth = 1.8;
          ctx.stroke();

          // Helmet with glowing visor slot & red plume
          ctx.fillStyle = '#7f1d1d';
          ctx.fillRect(-6, -64, 12, 14);
          ctx.fillStyle = '#ef4444'; // Red plume
          ctx.beginPath();
          ctx.moveTo(0, -64); ctx.lineTo(6, -74); ctx.lineTo(-2, -70);
          ctx.fill();

          ctx.fillStyle = '#fef08a'; // Glowing visor slot
          ctx.fillRect(-3, -60, 7, 2.5);

          ctx.restore();

          // Black Dragon Egg carried by middle knight (knight index 4)
          if (i === 4 && knightX <= portalX) {
            const eggX = knightX + 16;
            const eggY = kY - 45;

            // Egg absorbing ambient light glow effect
            const eggGlow = ctx.createRadialGradient(eggX, eggY, 2, eggX, eggY, 22);
            eggGlow.addColorStop(0, 'rgba(0, 0, 0, 1)');
            eggGlow.addColorStop(0.5, 'rgba(120, 0, 180, 0.6)');
            eggGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
            ctx.fillStyle = eggGlow;
            ctx.beginPath();
            ctx.arc(eggX, eggY, 22, 0, Math.PI * 2);
            ctx.fill();

            // Black Egg shape
            ctx.fillStyle = '#09090b';
            ctx.beginPath();
            ctx.ellipse(eggX, eggY, 8, 12, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#a855f7';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Egg glowing red vein cracks
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(eggX - 3, eggY - 5);
            ctx.lineTo(eggX + 2, eggY);
            ctx.lineTo(eggX - 1, eggY + 6);
            ctx.stroke();
          }
        }

        // Transition to Scene 2 after 11.5s
        if (elapsed > 11.5) {
          setSceneStage('DRAGON_RAGE');
          startTimeRef.current = Date.now();
        }
      }

      // SCENE 2: DRAČÍ HNĚV A ŽALOSTNÝ ŘEV (Black Dragon Mapata Lands)
      if (sceneStage === 'DRAGON_RAGE') {
        if (elapsed < 2.0) {
          setSubtitle('1 vteřinu po zmizení portálu na stejné místo dopadne obrovský černý drak Mapata!');
          if (!dragonLandPlayed) {
            dragonLandPlayed = true;
            soundEngine.playTrapHurt(); // Heavy impact
          }
        } else if (elapsed < 5.5) {
          setSubtitle('Kamera sleduje jeho svalnaté nohy, dlouhý krk, vyceněné tesáky s jedem a škorpioní bodec!');
        } else {
          setSubtitle('Vycítil, že dračí vejce je pryč. Zakloní hlavu na silných nohách a vydá ŽALOSTNÝ ŘEV plný žalu a bolesti!');
          if (!dragonRoarPlayed && elapsed > 5.8) {
            dragonRoarPlayed = true;
            soundEngine.playMapataPitifulRoar();
            setIsRoaring(true);
          }
        }

        const landSiteX = width * 0.65;
        const groundYPos = groundY - 15;

        // Ground shake effect on landing
        const shakeTime = Math.max(0, 1 - elapsed * 1.5);
        const shakeX = (Math.random() - 0.5) * 12 * shakeTime;
        const shakeY = (Math.random() - 0.5) * 12 * shakeTime;

        ctx.save();
        ctx.translate(shakeX, shakeY);

        // Scorched earth crater with glowing fissures
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.ellipse(landSiteX, groundYPos + 10, 110, 35, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Pitiful Roar Visual Shockwaves (When roaring)
        if (elapsed > 5.5) {
          ctx.strokeStyle = 'rgba(233, 213, 255, 0.7)';
          ctx.lineWidth = 3;
          for (let sw = 1; sw <= 4; sw++) {
            const radius = ((elapsed * 70 + sw * 30) % 120);
            ctx.beginPath();
            ctx.arc(landSiteX, groundYPos - 60, radius, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        ctx.restore();

        // Complete cutscene after 10s of dragon scene
        if (elapsed > 10) {
          setTimeout(() => onComplete(), 50);
          return;
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [sceneStage, onComplete]);

  return (
    <div className="relative w-full h-full min-h-[500px] bg-black flex flex-col items-center justify-center overflow-hidden font-sans">
      {/* Canvas view container */}
      <div className="relative w-full max-w-5xl h-auto aspect-video flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={960}
          height={540}
          className="w-full h-full rounded-xl shadow-2xl border border-red-950/40"
        />

        {/* Mapata Dragon Artwork Overlay for Scene 2 (Intro) */}
        {sceneStage === 'DRAGON_RAGE' && (
          <div className="absolute left-[65%] top-[56%] -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-300">
            <MapataDragonArt
              size="xl"
              pose={isRoaring ? 'tail_raise' : 'idle'}
              className="scale-125 sm:scale-150 drop-shadow-[0_20px_45px_rgba(168,85,247,0.7)]"
            />
          </div>
        )}
      </div>

      {/* Subtitles Overlay */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-11/12 max-w-3xl bg-black/85 border border-red-900/50 backdrop-blur-md px-6 py-3 rounded-xl text-center shadow-lg">
        <p className="text-red-200 text-sm sm:text-base md:text-lg font-medium tracking-wide animate-pulse">
          {subtitle}
        </p>
      </div>

      {/* Top right quick controls */}
      <div className="absolute top-4 right-4 flex items-center gap-3">
        <button
          onClick={() => soundEngine.playMapataPitifulRoar()}
          className="px-3 py-2 bg-purple-950/80 hover:bg-purple-800 border border-purple-600/60 text-purple-200 text-xs font-semibold rounded-lg shadow-md transition flex items-center gap-1.5"
          title="Přehrát žalostný řev Mapaty"
        >
          <span>Žalostný řev 🔊</span>
        </button>

        <button
          onClick={() => {
            setIsAudioEnabled(!isAudioEnabled);
            soundEngine.setVolume(isAudioEnabled ? 0 : volume);
          }}
          className="p-2.5 bg-black/70 hover:bg-red-950/80 border border-red-900/40 text-red-200 rounded-lg transition"
          title="Zvuk"
        >
          {isAudioEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>

        <button
          onClick={onComplete}
          className="flex items-center gap-2 px-4 py-2 bg-red-900/80 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-md border border-red-600 transition"
        >
          <span>Přeskočit</span>
          <SkipForward className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
