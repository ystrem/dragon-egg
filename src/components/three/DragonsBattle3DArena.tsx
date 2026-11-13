import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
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
  buildCharosa3D,
  buildForestArena3D,
  Charosa3DRig,
} from './proceduralActors3d';
import { MapataDragonArt } from '../art/MapataDragonArt';
import { OhnivakDragonArt } from '../art/OhnivakDragonArt';

interface DragonsBattle3DArenaProps {
  charosasLeft: number;
  mapataPose: 'flying' | 'attack' | 'tail_raise';
  ohnivakPose: 'idle' | 'breathe_fire';
}

/**
 * Dual-Viewport Split-Screen Three.js 3D Arena (Top: Mapata Aerial, Bottom: Ohnivák Ground)
 */
export const DragonsBattle3DArena: React.FC<DragonsBattle3DArenaProps> = ({
  charosasLeft,
  mapataPose,
  ohnivakPose,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({ charosasLeft, mapataPose, ohnivakPose });
  useEffect(() => {
    stateRef.current = { charosasLeft, mapataPose, ohnivakPose };
  }, [charosasLeft, mapataPose, ohnivakPose]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !isWebGLAvailable()) {
      setWebglFailed(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createStudioRenderer(container, isSoftwareGl);
    renderer.setScissorTest(true);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09080d);
    scene.fog = new THREE.FogExp2(0x09080d, 0.036);

    const envTex = applyStudioEnvironment(renderer, scene);
    addStudioLightingRig(scene, isSoftwareGl, 12);
    buildForestArena3D(scene, renderer, 18);

    // Mapata (Aerial Winged Black Dragon)
    const mapata = buildDragon3D('MAPATA');
    mapata.root.position.set(-2.2, 1.35, -1.2);
    mapata.root.rotation.y = Math.PI * 0.3;
    scene.add(mapata.root);

    // Ohnivák (Ground Crimson Dragon)
    const ohnivak = buildDragon3D('OHNIVAK');
    const ohnivakShadow = createContactShadowMesh(1.3);
    ohnivak.root.add(ohnivakShadow);
    ohnivak.root.position.set(2.1, 0, 1.6);
    ohnivak.root.rotation.y = -Math.PI * 0.72;
    scene.add(ohnivak.root);

    // Fire Glow PointLight for Ohnivák
    const fireLight = new THREE.PointLight(0xf97316, 1.5, 9, 2);
    fireLight.position.set(2.1, 1.4, 1.2);
    scene.add(fireLight);

    // Pack of up to 10 3D Charosas circling the clearing
    const charosas: Charosa3DRig[] = [];
    for (let i = 0; i < 10; i++) {
      const c = buildCharosa3D();
      c.root.scale.setScalar(0.75);
      const angle = (i / 10) * Math.PI * 2;
      c.root.position.set(Math.cos(angle) * 2.8, 0, Math.sin(angle) * 2.8);
      c.root.lookAt(0, 0, 0);
      scene.add(c.root);
      charosas.push(c);
    }

    const camMapata = new THREE.PerspectiveCamera(48, 2, 0.1, 80);
    camMapata.position.set(-4.8, 4.4, 3.6);
    camMapata.lookAt(0, 0.9, 0);

    const camOhnivak = new THREE.PerspectiveCamera(46, 2, 0.1, 80);
    camOhnivak.position.set(4.8, 1.9, 4.4);
    camOhnivak.lookAt(0.4, 0.9, 0);

    if (!isSoftwareGl) {
      renderer.compile(scene, camMapata);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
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

      // Mapata aerial motion
      const mapataAtk = s.mapataPose === 'attack' || s.mapataPose === 'tail_raise';
      mapata.root.position.y = 1.35 + Math.sin(elapsed * 2.8) * 0.18 + (mapataAtk ? -0.35 : 0);
      mapata.leftWing.rotation.z = Math.sin(elapsed * 5.2) * 0.42;
      mapata.rightWing.rotation.z = -Math.sin(elapsed * 5.2) * 0.42;
      mapata.tail.rotation.x = s.mapataPose === 'tail_raise' ? 0.65 : Math.sin(elapsed * 3) * 0.18;

      // Ohnivák ground motion
      const isFire = s.ohnivakPose === 'breathe_fire';
      ohnivak.body.position.y = 1.05 + Math.sin(elapsed * 2.4) * 0.05;
      ohnivak.neck.rotation.x = isFire ? 0.35 : Math.sin(elapsed * 1.8) * 0.08;
      fireLight.intensity = THREE.MathUtils.damp(fireLight.intensity, isFire ? 6.5 : 1.6, 8, delta);

      // Show remaining Charosas
      charosas.forEach((c, idx) => {
        c.root.visible = idx < s.charosasLeft;
        if (c.root.visible) {
          const orbitAngle = (idx / 10) * Math.PI * 2 + elapsed * 0.42;
          const r = 2.5 + Math.sin(elapsed * 2 + idx) * 0.25;
          c.root.position.set(Math.cos(orbitAngle) * r, 0, Math.sin(orbitAngle) * r);
          c.root.lookAt(0, 0, 0);
          c.tailGroup.rotation.x = Math.sin(elapsed * 4 + idx) * 0.25;
        }
      });

      const w = Math.max(1, container.clientWidth);
      const h = Math.max(2, container.clientHeight);
      const halfH = Math.floor(h / 2);

      // Top Half Viewport: Mapata Aerial Camera
      camMapata.aspect = w / Math.max(1, halfH);
      camMapata.updateProjectionMatrix();
      renderer.setViewport(0, halfH, w, h - halfH);
      renderer.setScissor(0, halfH, w, h - halfH);
      renderer.render(scene, camMapata);

      // Bottom Half Viewport: Ohnivák Ground Camera
      camOhnivak.aspect = w / Math.max(1, halfH);
      camOhnivak.updateProjectionMatrix();
      renderer.setViewport(0, 0, w, halfH);
      renderer.setScissor(0, 0, w, halfH);
      renderer.render(scene, camOhnivak);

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
  }, []);

  if (webglFailed) {
    return (
      <div className="w-full h-full grid grid-rows-2 gap-3 p-4">
        <div className="flex items-center justify-center">
          <MapataDragonArt size="md" pose={mapataPose} />
        </div>
        <div className="flex items-center justify-center">
          <OhnivakDragonArt size="md" pose={ohnivakPose} />
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full" />;
};
