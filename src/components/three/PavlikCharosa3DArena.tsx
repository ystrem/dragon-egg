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
  buildNinjaPavlik3D,
  buildCharosa3D,
  buildForestArena3D,
} from './proceduralActors3d';
import { NinjaPavlikArt } from '../art/NinjaPavlikArt';
import { CharosaArt } from '../art/CharosaArt';

interface PavlikCharosa3DArenaProps {
  pavlikCustom: PavlikCustomization;
  phase: 'WALK_MEADOW' | 'CHAROSA_BOSS' | 'WALK_CASTLE';
  isWalking: boolean;
  isTrapped: boolean;
  isCharosaVulnerable: boolean;
  dodgesCount: number;
}

export const PavlikCharosa3DArena: React.FC<PavlikCharosa3DArenaProps> = ({
  pavlikCustom,
  phase,
  isWalking,
  isTrapped,
  isCharosaVulnerable,
  dodgesCount,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    phase,
    isWalking,
    isTrapped,
    isCharosaVulnerable,
    dodgesCount,
  });

  useEffect(() => {
    stateRef.current = {
      phase,
      isWalking,
      isTrapped,
      isCharosaVulnerable,
      dodgesCount,
    };
  }, [phase, isWalking, isTrapped, isCharosaVulnerable, dodgesCount]);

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
    scene.background = new THREE.Color(0x0a090c);
    scene.fog = new THREE.FogExp2(0x0a090c, 0.045);

    const envTex = applyStudioEnvironment(renderer, scene);
    addStudioLightingRig(scene, isSoftwareGl, 10);
    buildForestArena3D(scene, renderer, 16);

    const camera = new THREE.PerspectiveCamera(
      45,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      80
    );
    camera.position.set(0, 2.5, 5.8);
    camera.lookAt(0, 1.0, 0);

    // 3D Ninja Pavlík
    const pavlik = buildNinjaPavlik3D(pavlikCustom);
    const pavlikShadow = createContactShadowMesh(0.95);
    pavlik.root.add(pavlikShadow);
    pavlik.root.position.set(-1.3, 0, 0.3);
    pavlik.root.rotation.y = Math.PI * 0.42;
    scene.add(pavlik.root);

    // 3D Charosa Boss
    const charosa = buildCharosa3D();
    const charosaShadow = createContactShadowMesh(1.15);
    charosa.root.add(charosaShadow);
    charosa.root.position.set(1.9, 0, -0.2);
    charosa.root.rotation.y = -Math.PI * 0.48;
    scene.add(charosa.root);

    // 3D Animated Šlahouny Vines (visible when trapped)
    const vinesGroup = new THREE.Group();
    const vineMat = new THREE.MeshStandardMaterial({
      color: 0x365314,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.35,
      roughness: 0.85,
    });
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(angle) * 1.1, 0, Math.sin(angle) * 1.1),
        new THREE.Vector3(Math.cos(angle) * 0.55, 0.7, Math.sin(angle) * 0.55),
        new THREE.Vector3(Math.cos(angle + 0.5) * 0.32, 1.45, Math.sin(angle + 0.5) * 0.32),
      ]);
      const vine = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 14, 0.055, 6, false),
        vineMat
      );
      vine.castShadow = true;
      vinesGroup.add(vine);
    }
    vinesGroup.visible = false;
    pavlik.root.add(vinesGroup);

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
    let walkPhase = 0;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const s = stateRef.current;

      const isBoss = s.phase === 'CHAROSA_BOSS';
      charosa.root.visible = isBoss;

      // Pavlík animation & positioning
      const targetPavlikX = isBoss ? -1.45 : 0;
      const targetPavlikRot = isBoss ? Math.PI * 0.45 : 0;
      pavlik.root.position.x = THREE.MathUtils.damp(pavlik.root.position.x, targetPavlikX, 6, delta);
      pavlik.root.rotation.y = THREE.MathUtils.damp(pavlik.root.rotation.y, targetPavlikRot, 6, delta);

      if (s.isWalking) {
        walkPhase += delta * 14;
        pavlik.leftLeg.rotation.x = Math.sin(walkPhase) * 0.55;
        pavlik.rightLeg.rotation.x = -Math.sin(walkPhase) * 0.55;
        pavlik.rightArm.rotation.x = -0.75 + Math.sin(walkPhase) * 0.28;
        pavlik.leftArm.rotation.x = -Math.sin(walkPhase) * 0.35;
      } else {
        pavlik.leftLeg.rotation.x = THREE.MathUtils.damp(pavlik.leftLeg.rotation.x, 0, 8, delta);
        pavlik.rightLeg.rotation.x = THREE.MathUtils.damp(pavlik.rightLeg.rotation.x, 0, 8, delta);
        pavlik.rightArm.rotation.x = THREE.MathUtils.damp(pavlik.rightArm.rotation.x, -0.55, 8, delta);
        pavlik.leftArm.rotation.x = THREE.MathUtils.damp(pavlik.leftArm.rotation.x, 0, 8, delta);
      }

      pavlik.torso.position.y = 0.85 + Math.sin(elapsed * 2.5) * 0.025;

      // Vines trap animation
      vinesGroup.visible = s.isTrapped;
      if (s.isTrapped) {
        vinesGroup.rotation.y = elapsed * 1.4;
        vinesGroup.scale.y = 0.9 + Math.sin(elapsed * 6) * 0.1;
      }

      // Charosa boss animation
      if (isBoss) {
        const lungeOffset = s.isCharosaVulnerable
          ? 0
          : Math.sin(elapsed * 2.8) * 0.35;
        charosa.root.position.x = 1.65 - lungeOffset;
        charosa.body.position.y = s.isCharosaVulnerable
          ? 0.68 + Math.sin(elapsed * 1.6) * 0.02
          : 0.92 + Math.abs(Math.sin(elapsed * 3.5)) * 0.12;
        charosa.tailGroup.rotation.x = s.isCharosaVulnerable
          ? -0.35
          : Math.sin(elapsed * 4.5) * 0.35;
      }

      // Smooth damped camera tracking
      const camTargetX = isBoss ? 0.15 : 0;
      const camTargetY = isBoss ? 2.2 : 2.35;
      const camTargetZ = isBoss ? 5.9 : 4.8;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, camTargetX, 4, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camTargetY, 4, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camTargetZ, 4, delta);
      camera.lookAt(0, 1.0, 0);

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
  }, [pavlikCustom]);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex items-center justify-center gap-10">
        <NinjaPavlikArt custom={pavlikCustom} size="lg" isWalking={isWalking} />
        {phase === 'CHAROSA_BOSS' && <CharosaArt size="lg" isWalking={isWalking} />}
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full" />;
};
