import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PavlikCustomization } from '../../types';
import { soundEngine } from '../../audio/soundEngine';
import {
  detectSoftwareWebGL,
  isWebGLAvailable,
  createStudioRenderer,
  applyStudioEnvironment,
  addStudioLightingRig,
  createContactShadowMesh,
  scheduleSoftwareFrame,
  disposeSceneResources,
  _vec3A,
  _vec3B,
} from './threeUtils';
import {
  buildNinjaPavlik3D,
  buildDragon3D,
  buildCharosa3D,
  buildDragonEgg3D,
  buildForestArena3D,
  NinjaPavlikRig,
  Dragon3DRig,
  Charosa3DRig,
} from './proceduralActors3d';
import { NinjaPavlikArt } from '../art/NinjaPavlikArt';
import { ChevronDown, ChevronUp, RotateCcw, Swords } from 'lucide-react';

export type ShowcaseSubject = 'PAVLIK' | 'MAPATA' | 'OHNIVAK' | 'HONZIK' | 'CHAROSA' | 'EGG';
type CameraPreset = 'HERO' | 'WEAPON' | 'ARENA';

interface Character3DViewerProps {
  pavlikCustom: PavlikCustomization;
  mode?: 'embedded' | 'fullscreen';
  controlledSubject?: ShowcaseSubject;
  onBack?: () => void;
}

export const Character3DViewer: React.FC<Character3DViewerProps> = ({
  pavlikCustom,
  mode = 'embedded',
  controlledSubject,
  onBack,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [subject, setSubject] = useState<ShowcaseSubject>(controlledSubject ?? 'PAVLIK');
  const [preset, setPreset] = useState<CameraPreset>('HERO');
  const [dockOpen, setDockOpen] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  const subjectRef = useRef<ShowcaseSubject>(subject);
  const customRef = useRef<PavlikCustomization>(pavlikCustom);
  const attackTimerRef = useRef(0);
  const cameraTargetPosRef = useRef<THREE.Vector3 | null>(null);
  const cameraTargetLookRef = useRef<THREE.Vector3 | null>(null);
  const rebuildActorRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (controlledSubject) {
      setSubject(controlledSubject);
    }
  }, [controlledSubject]);

  useEffect(() => {
    subjectRef.current = subject;
    rebuildActorRef.current?.();
    const distScale = mode === 'embedded' ? 0.92 : 1.0;
    if (subject === 'MAPATA' || subject === 'OHNIVAK' || subject === 'HONZIK') {
      cameraTargetPosRef.current = new THREE.Vector3(2.8 * distScale, 2.25, 5.2 * distScale);
      cameraTargetLookRef.current = new THREE.Vector3(0, 1.35, 0);
    } else if (subject === 'CHAROSA') {
      cameraTargetPosRef.current = new THREE.Vector3(1.8 * distScale, 1.85, 4.1 * distScale);
      cameraTargetLookRef.current = new THREE.Vector3(0, 0.95, 0);
    } else {
      cameraTargetPosRef.current = new THREE.Vector3(0.4 * distScale, 1.8, 3.85 * distScale);
      cameraTargetLookRef.current = new THREE.Vector3(0, 1.05, 0);
    }
  }, [subject, mode]);

  useEffect(() => {
    customRef.current = pavlikCustom;
    if (subjectRef.current === 'PAVLIK') {
      rebuildActorRef.current?.();
    }
  }, [pavlikCustom]);

  const applyCameraPreset = (nextPreset: CameraPreset) => {
    setPreset(nextPreset);
    const isDragon =
      subjectRef.current === 'MAPATA' ||
      subjectRef.current === 'OHNIVAK' ||
      subjectRef.current === 'HONZIK';
    if (nextPreset === 'HERO') {
      cameraTargetPosRef.current = isDragon
        ? new THREE.Vector3(2.8, 2.25, 5.2)
        : new THREE.Vector3(0.4, 1.8, 3.85);
      cameraTargetLookRef.current = new THREE.Vector3(0, isDragon ? 1.35 : 1.05, 0);
    } else if (nextPreset === 'WEAPON') {
      cameraTargetPosRef.current = isDragon
        ? new THREE.Vector3(1.5, 2.0, 2.8)
        : new THREE.Vector3(1.75, 1.55, 2.15);
      cameraTargetLookRef.current = isDragon
        ? new THREE.Vector3(0, 1.65, 0.8)
        : new THREE.Vector3(0.35, 1.15, 0.25);
    } else {
      cameraTargetPosRef.current = new THREE.Vector3(-4.4, 3.6, 6.4);
      cameraTargetLookRef.current = new THREE.Vector3(0, 1.0, 0);
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !isWebGLAvailable()) {
      setWebglFailed(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createStudioRenderer(container, isSoftwareGl);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090b0f);
    scene.fog = new THREE.FogExp2(0x090b0f, 0.042);

    const envTex = applyStudioEnvironment(renderer, scene);
    addStudioLightingRig(scene, isSoftwareGl, 8);
    buildForestArena3D(scene, renderer, 14);

    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      80
    );
    camera.position.set(0, 1.85, mode === 'embedded' ? 3.55 : 4.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.05, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !isSoftwareGl && mode === 'embedded';
    controls.autoRotateSpeed = 1.1;
    controls.minDistance = 1.9;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI * 0.49;

    const handleControlStart = () => {
      cameraTargetPosRef.current = null;
      cameraTargetLookRef.current = null;
    };
    controls.addEventListener('start', handleControlStart);

    const actorStage = new THREE.Group();
    const shadowDisc = createContactShadowMesh(1.15);
    actorStage.add(shadowDisc);
    scene.add(actorStage);

    let activePavlik: NinjaPavlikRig | null = null;
    let activeDragon: Dragon3DRig | null = null;
    let activeCharosa: Charosa3DRig | null = null;
    let activeEgg: THREE.Group | null = null;

    const clearCurrentActor = () => {
      for (const child of [...actorStage.children]) {
        if (child !== shadowDisc) {
          actorStage.remove(child);
          disposeSceneResources(child);
        }
      }
      activePavlik = null;
      activeDragon = null;
      activeCharosa = null;
      activeEgg = null;
    };

    const rebuildActor = () => {
      clearCurrentActor();
      const current = subjectRef.current;
      if (current === 'PAVLIK') {
        activePavlik = buildNinjaPavlik3D(customRef.current);
        actorStage.add(activePavlik.root);
      } else if (current === 'MAPATA' || current === 'OHNIVAK' || current === 'HONZIK') {
        activeDragon = buildDragon3D(current);
        activeDragon.root.scale.setScalar(0.88);
        actorStage.add(activeDragon.root);
      } else if (current === 'CHAROSA') {
        activeCharosa = buildCharosa3D();
        actorStage.add(activeCharosa.root);
      } else {
        activeEgg = buildDragonEgg3D();
        actorStage.add(activeEgg);
      }
    };

    rebuildActorRef.current = rebuildActor;
    rebuildActor();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    const frameRef = { id: 0 };
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (attackTimerRef.current > 0) {
        attackTimerRef.current = Math.max(0, attackTimerRef.current - delta);
      }
      const atkSwing =
        attackTimerRef.current > 0
          ? Math.sin((1 - attackTimerRef.current / 0.45) * Math.PI) * 1.15
          : 0;

      if (activePavlik) {
        activePavlik.torso.position.y = 0.85 + Math.sin(elapsed * 2.4) * 0.02;
        activePavlik.head.rotation.y = Math.sin(elapsed * 1.1) * 0.08;
        activePavlik.rightArm.rotation.x = -0.55 - atkSwing;
        activePavlik.torso.rotation.y = atkSwing * 0.35;
      } else if (activeDragon) {
        activeDragon.body.position.y = 1.05 + Math.sin(elapsed * 2.0) * 0.05;
        activeDragon.leftWing.rotation.z = Math.sin(elapsed * 3.2) * 0.22 + atkSwing * 0.3;
        activeDragon.rightWing.rotation.z = -Math.sin(elapsed * 3.2) * 0.22 - atkSwing * 0.3;
        activeDragon.neck.rotation.x = Math.sin(elapsed * 1.6) * 0.08 + atkSwing * 0.25;
        activeDragon.tail.rotation.y = Math.sin(elapsed * 2.3) * 0.18;
      } else if (activeCharosa) {
        activeCharosa.body.position.y = 0.88 + Math.sin(elapsed * 3.1) * 0.035;
        activeCharosa.tailGroup.rotation.x = Math.sin(elapsed * 3.8) * 0.25 + atkSwing * 0.6;
        activeCharosa.head.rotation.y = Math.sin(elapsed * 1.9) * 0.14;
      } else if (activeEgg) {
        activeEgg.rotation.y = elapsed * 0.45;
      }

      if (cameraTargetPosRef.current && cameraTargetLookRef.current) {
        _vec3A.copy(cameraTargetPosRef.current);
        _vec3B.copy(cameraTargetLookRef.current);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _vec3A.x, 6, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _vec3A.y, 6, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _vec3A.z, 6, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _vec3B.x, 6, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _vec3B.y, 6, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _vec3B.z, 6, delta);
        if (camera.position.distanceTo(_vec3A) < 0.05) {
          cameraTargetPosRef.current = null;
          cameraTargetLookRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleSoftwareFrame(renderer, tick, frameRef);
      } else {
        frameRef.id = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      scheduleSoftwareFrame(renderer, tick, frameRef);
    } else {
      frameRef.id = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameRef.id);
      clearTimeout(frameRef.id);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposeSceneResources(scene);
      envTex.dispose();
      renderer.dispose();
      rebuildActorRef.current = null;
    };
  }, [mode]);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950 rounded-xl p-4 text-center">
        <NinjaPavlikArt custom={pavlikCustom} size="lg" />
        <p className="text-xs text-zinc-400 mt-2">3D náhled je dočasně přepnut na 2D zobrazení.</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden rounded-xl bg-[#090b0f] select-none">
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Embedded Quick Action Controls */}
      {mode === 'embedded' && (
        <div className="absolute bottom-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between gap-2 pointer-events-none">
          <span className="px-2.5 py-1 rounded-lg bg-black/80 border border-white/15 text-[10px] font-mono text-zinc-300">
            Tažením otoč 3D
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playSwordSlash();
              attackTimerRef.current = 0.45;
            }}
            className="pointer-events-auto px-3 py-1.5 rounded-lg bg-red-600/90 hover:bg-red-500 border border-red-400/50 text-white text-[11px] font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Swords className="w-3.5 h-3.5" />
            <span>Útok 3D</span>
          </button>
        </div>
      )}

      {/* Fullscreen 3D World Showcase HUD (Top-Left Minimal Title + Collapsible Bottom Dock) */}
      {mode === 'fullscreen' && (
        <>
          <div className="absolute top-4 left-4 z-10 flex items-center gap-3">
            {onBack && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onBack();
                }}
                className="px-3.5 py-2 rounded-xl bg-black/85 hover:bg-zinc-900 border border-white/15 text-xs font-bold text-zinc-200 transition cursor-pointer whitespace-nowrap"
              >
                Zpět do menu
              </button>
            )}
            <div className="px-3.5 py-2 rounded-xl bg-black/85 border border-white/15">
              <h2 className="text-sm font-black text-white">3D Prohlížeč světa Dragon Egg</h2>
              <p className="text-[11px] text-zinc-400">
                {subject === 'PAVLIK' ? `Ninja Pavlík · ${pavlikCustom.suitColor} · ${pavlikCustom.weapon}` : subject}
              </p>
            </div>
          </div>

          <div
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center transition-transform duration-200"
            style={{
              maxWidth: 'min(940px, 94vw)',
              transform: `translate(-50%, ${dockOpen ? '0' : 'calc(100% - 34px)'})`,
            }}
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDockOpen((prev) => !prev);
              }}
              className="px-4 py-1.5 rounded-t-xl bg-zinc-900/95 border border-b-0 border-white/15 text-xs font-semibold text-zinc-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              <span>{dockOpen ? 'Skrýt ovládání' : 'Zobrazit ovládání'}</span>
            </button>

            <div className="w-full bg-zinc-950/92 border border-white/15 rounded-2xl p-3 flex flex-wrap items-center justify-center gap-3 shadow-2xl">
              {/* Subject Switcher */}
              <div className="flex flex-wrap items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                {(
                  [
                    { id: 'PAVLIK', label: 'Pavlík' },
                    { id: 'MAPATA', label: 'Mapata' },
                    { id: 'OHNIVAK', label: 'Ohnivák' },
                    { id: 'HONZIK', label: 'Honzík' },
                    { id: 'CHAROSA', label: 'Charosa' },
                    { id: 'EGG', label: 'Dračí vejce' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSubject(item.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                      subject === item.id
                        ? 'bg-red-600 text-white'
                        : 'text-zinc-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Camera Presets */}
              <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                {(
                  [
                    { id: 'HERO', label: 'Hrdina' },
                    { id: 'WEAPON', label: 'Detail' },
                    { id: 'ARENA', label: 'Les' },
                  ] as const
                ).map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      applyCameraPreset(cam.id);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                      preset === cam.id
                        ? 'bg-zinc-700 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>

              {/* Attack & Reset Actions */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSwordSlash();
                  attackTimerRef.current = 0.45;
                }}
                className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>Ukázka útoku</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  applyCameraPreset('HERO');
                }}
                aria-label="Resetovat kameru"
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
