import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { PavlikCustomization } from '../../types';
import {
  detectSoftwareWebGL,
  isWebGLAvailable,
  createStudioRenderer,
  applyStudioEnvironment,
  addStudioLightingRig,
  createContactShadowMesh,
  scheduleSoftwareFrame,
  disposeSceneResources,
} from './threeUtils';
import {
  buildDragon3D,
  buildCastleOskuter3D,
  buildNinjaPavlik3D,
  buildRedKnight3D,
  buildShlahounyCluster3D,
  buildVolleyArrow3D,
  buildForestArena3D,
  RedKnight3DRig,
} from './proceduralActors3d';
import { MapataDragonArt } from '../art/MapataDragonArt';
import { HonzikDragonArt } from '../art/HonzikDragonArt';

interface FlightAndLanding3DSceneProps {
  mode: 'MAPATA_OCEAN' | 'HONZIK_OSKUTER' | 'COURTYARD_STEALTH';
  subPhase: string;
  altitude?: number;
  wingState?: 'LEFT' | 'RIGHT';
  isDrowned?: boolean;
  isTrapped?: boolean;
  hasInsects?: boolean;
  isHoldingBreath?: boolean;
  arrowsDodged?: number;
  pavlikCustom?: PavlikCustomization;
}

const DEFAULT_PAVLIK: PavlikCustomization = {
  suitColor: 'Červená',
  eyeColor: 'Rudá',
  hairColor: 'Černé',
  weapon: 'Kopí',
};

export const FlightAndLanding3DScene: React.FC<FlightAndLanding3DSceneProps> = ({
  mode,
  subPhase,
  altitude = 85,
  wingState = 'LEFT',
  isDrowned = false,
  isTrapped = false,
  hasInsects = false,
  isHoldingBreath = false,
  arrowsDodged = 0,
  pavlikCustom = DEFAULT_PAVLIK,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    subPhase,
    altitude,
    wingState,
    isDrowned,
    isTrapped,
    hasInsects,
    isHoldingBreath,
    arrowsDodged,
  });

  useEffect(() => {
    stateRef.current = {
      subPhase,
      altitude,
      wingState,
      isDrowned,
      isTrapped,
      hasInsects,
      isHoldingBreath,
      arrowsDodged,
    };
  }, [
    subPhase,
    altitude,
    wingState,
    isDrowned,
    isTrapped,
    hasInsects,
    isHoldingBreath,
    arrowsDodged,
  ]);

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
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const isDaylight = mode === 'COURTYARD_STEALTH';
    scene.background = new THREE.Color(isDaylight ? 0x386694 : 0x06101e);
    scene.fog = new THREE.FogExp2(isDaylight ? 0x386694 : 0x06101e, isDaylight ? 0.022 : 0.026);

    const envTex = applyStudioEnvironment(renderer, scene);
    const { keyLight, hemiLight } = addStudioLightingRig(scene, isSoftwareGl, 14);
    if (isDaylight) {
      keyLight.color.setHex(0xfffbeb);
      keyLight.intensity = 2.6;
      hemiLight.color.setHex(0x93c5fd);
      hemiLight.groundColor.setHex(0x365314);
      hemiLight.intensity = 0.95;
    }

    const camera = new THREE.PerspectiveCamera(
      48,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      110
    );
    camera.position.set(0, 3.8, 7.6);
    camera.lookAt(0, 1.5, 0);

    // Environment based on mode
    let oceanMesh: THREE.Mesh | null = null;
    let coastSand: THREE.Mesh | null = null;

    if (mode === 'MAPATA_OCEAN') {
      const oceanGeo = new THREE.PlaneGeometry(80, 80, 24, 24);
      oceanGeo.rotateX(-Math.PI / 2);
      const oceanMat = new THREE.MeshStandardMaterial({
        color: 0x0c4a6e,
        roughness: 0.22,
        metalness: 0.65,
      });
      oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
      oceanMesh.receiveShadow = true;
      scene.add(oceanMesh);

      coastSand = new THREE.Mesh(
        new THREE.CircleGeometry(14, 32),
        new THREE.MeshStandardMaterial({ color: 0xc29b61, roughness: 0.9 })
      );
      coastSand.rotation.x = -Math.PI / 2;
      coastSand.position.set(0, 0.05, -2);
      coastSand.visible = false;
      scene.add(coastSand);
    } else {
      buildForestArena3D(scene, renderer, 20);
    }

    // Castle Oskuter for HONZIK_OSKUTER & COURTYARD_STEALTH
    const castle = mode !== 'MAPATA_OCEAN' ? buildCastleOskuter3D(0.95) : null;
    if (castle) {
      castle.root.position.set(0, 0, -9.5);
      scene.add(castle.root);
    }

    // Active 3D Dragon
    const dragon = buildDragon3D(mode === 'MAPATA_OCEAN' ? 'MAPATA' : 'HONZIK');
    if (mode !== 'MAPATA_OCEAN') {
      dragon.root.scale.setScalar(1.15);
    }
    dragon.root.rotation.y = Math.PI;
    scene.add(dragon.root);

    // Pavlík (either standing at gate in HONZIK_OSKUTER or riding Honzík / stealth in COURTYARD_STEALTH)
    const pavlik = mode !== 'MAPATA_OCEAN' ? buildNinjaPavlik3D(pavlikCustom) : null;
    if (pavlik) {
      pavlik.root.add(createContactShadowMesh(0.75));
      if (mode === 'HONZIK_OSKUTER') {
        pavlik.root.scale.setScalar(0.85);
        pavlik.root.position.set(0, 0, -4.6);
      } else {
        pavlik.root.scale.setScalar(0.72);
        dragon.body.add(pavlik.root);
        pavlik.root.position.set(0, 0.35, -0.1);
        pavlik.root.rotation.y = Math.PI;
      }
      if (mode === 'HONZIK_OSKUTER') scene.add(pavlik.root);
    }

    // Landing target rings for HONZIK_OSKUTER
    const landingRings: THREE.Mesh[] = [];
    if (mode === 'HONZIK_OSKUTER') {
      const cols = [0x10b981, 0xef4444, 0x10b981];
      [-3.0, 0, 3.0].forEach((x, idx) => {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.95, 1.22, 32),
          new THREE.MeshBasicMaterial({ color: cols[idx], side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(x, 0.06, -4.6);
        ring.visible = false;
        scene.add(ring);
        landingRings.push(ring);
      });
    }

    // Courtyard knights, flies, bushes, and volley arrows for COURTYARD_STEALTH
    const knights: RedKnight3DRig[] = [];
    const volleyArrows: THREE.Group[] = [];
    const flySwarm = new THREE.Group();
    if (mode === 'COURTYARD_STEALTH') {
      for (let i = 0; i < 3; i++) {
        const rk = buildRedKnight3D();
        rk.root.add(createContactShadowMesh(0.65));
        rk.root.position.set(-4 + i * 4, 0, -3.5);
        scene.add(rk.root);
        knights.push(rk);
      }

      const flyMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
      for (let f = 0; f < 16; f++) {
        const fly = new THREE.Mesh(new THREE.SphereGeometry(0.045, 5, 5), flyMat);
        flySwarm.add(fly);
      }
      flySwarm.visible = false;
      dragon.head.add(flySwarm);

      for (let a = 0; a < 10; a++) {
        const arr = buildVolleyArrow3D();
        arr.visible = false;
        scene.add(arr);
        volleyArrows.push(arr);
      }
    }

    // Coast Shlahouny vine trap for MAPATA_OCEAN
    const vines = mode === 'MAPATA_OCEAN' ? buildShlahounyCluster3D(1.1, 1.5) : null;
    if (vines) {
      vines.visible = false;
      dragon.root.add(vines);
    }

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
      const s = stateRef.current;

      if (mode === 'MAPATA_OCEAN') {
        const isCoast = s.subPhase === 'COAST_CHOICE';
        if (oceanMesh) oceanMesh.visible = !isCoast;
        if (coastSand) coastSand.visible = isCoast;

        if (!isCoast) {
          const targetY = s.isDrowned ? -1.4 : 0.4 + (s.altitude / 100) * 3.4;
          dragon.root.position.y = THREE.MathUtils.damp(dragon.root.position.y, targetY, 5, delta);
          dragon.root.rotation.z = s.wingState === 'LEFT' ? 0.14 : -0.14;
          dragon.leftWing.rotation.z = Math.sin(elapsed * 7.5) * 0.52;
          dragon.rightWing.rotation.z = -dragon.leftWing.rotation.z;
          if (oceanMesh) {
            oceanMesh.position.y = Math.sin(elapsed * 2) * 0.15;
          }
          camera.position.set(0, 3.6, 8.2);
          camera.lookAt(0, Math.max(0.5, dragon.root.position.y), 0);
        } else {
          dragon.root.position.y = THREE.MathUtils.damp(dragon.root.position.y, 0, 6, delta);
          dragon.root.rotation.z = THREE.MathUtils.damp(dragon.root.rotation.z, 0, 6, delta);
          if (vines) vines.visible = s.isTrapped;
          camera.position.set(0, 2.8, 7.0);
          camera.lookAt(0, 1.0, 0);
        }
      } else if (mode === 'HONZIK_OSKUTER') {
        const isLanding = s.subPhase === 'LANDING';
        landingRings.forEach((r) => {
          r.visible = isLanding;
        });
        if (!isLanding) {
          dragon.root.position.set(0, 3.8 + Math.sin(elapsed * 2.5) * 0.35, 1.2);
          dragon.leftWing.rotation.z = Math.sin(elapsed * 5.8) * 0.48;
          dragon.rightWing.rotation.z = -dragon.leftWing.rotation.z;
          camera.position.set(0, 4.6, 8.6);
          camera.lookAt(0, 2.6, -4);
        } else {
          dragon.root.position.set(0, 4.2 + Math.sin(elapsed * 2.2) * 0.2, -3.6);
          camera.position.set(0, 5.2, 5.5);
          camera.lookAt(0, 1.0, -5.2);
        }
      } else if (mode === 'COURTYARD_STEALTH') {
        const isFlight = s.subPhase === 'FLIGHT_ESCAPE';
        knights.forEach((rk, i) => {
          rk.root.visible = !isFlight;
          if (!isFlight) {
            rk.root.position.x = -3.8 + i * 3.8 + Math.sin(elapsed * 1.1 + i) * 1.4;
          }
        });

        flySwarm.visible = !isFlight && s.hasInsects;
        if (flySwarm.visible) {
          flySwarm.children.forEach((f, idx) => {
            const a = elapsed * 8 + idx * 1.1;
            f.position.set(Math.cos(a) * 0.45, Math.sin(a * 1.5) * 0.35, 0.3 + Math.sin(a) * 0.35);
          });
        }

        if (!isFlight) {
          dragon.root.position.set(0, 0, 2.2);
          dragon.leftWing.rotation.z = -0.25;
          dragon.rightWing.rotation.z = 0.25;
          camera.position.set(0, 2.6, 7.2);
          camera.lookAt(0, 1.1, -3);
        } else {
          // Soaring skyward dodging castle volley arrows
          const weaveX = Math.sin(s.arrowsDodged * 1.4 + elapsed * 3.5) * 2.1;
          dragon.root.position.x = THREE.MathUtils.damp(dragon.root.position.x, weaveX, 6, delta);
          dragon.root.position.y = 4.6 + Math.sin(elapsed * 3) * 0.35;
          dragon.root.position.z = -1.2;
          dragon.leftWing.rotation.z = Math.sin(elapsed * 6.5) * 0.5;
          dragon.rightWing.rotation.z = -dragon.leftWing.rotation.z;

          volleyArrows.forEach((arr, idx) => {
            arr.visible = true;
            const cycle = (elapsed * 1.8 + idx * 0.21) % 1;
            const startX = -5.5 + (idx % 5) * 2.7;
            arr.position.set(startX * (1 - cycle * 0.5), 6.5 - cycle * 3.5, -8.5 + cycle * 14);
            arr.lookAt(dragon.root.position.x, dragon.root.position.y, dragon.root.position.z + 4);
          });

          camera.position.set(0, 5.4, 7.6);
          camera.lookAt(dragon.root.position.x * 0.4, 4.2, -3.5);
        }
      }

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
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      disposeSceneResources(scene);
      envTex.dispose();
      renderer.dispose();
    };
  }, [mode, pavlikCustom]);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        {mode === 'MAPATA_OCEAN' ? (
          <MapataDragonArt size="lg" pose="flying" />
        ) : (
          <HonzikDragonArt size="lg" pose="flying" />
        )}
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full" />;
};
