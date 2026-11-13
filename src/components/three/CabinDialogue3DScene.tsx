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
  buildKomenElf3D,
  buildCabin3D,
  buildForestArena3D,
} from './proceduralActors3d';
import { NinjaPavlikArt } from '../art/NinjaPavlikArt';

interface CabinDialogue3DSceneProps {
  pavlikCustom: PavlikCustomization;
  tailWagCount: number;
  isTeddyBeating: boolean;
  doorClosed: boolean;
}

export const CabinDialogue3DScene: React.FC<CabinDialogue3DSceneProps> = ({
  pavlikCustom,
  tailWagCount,
  isTeddyBeating,
  doorClosed,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({ tailWagCount, isTeddyBeating, doorClosed });
  useEffect(() => {
    stateRef.current = { tailWagCount, isTeddyBeating, doorClosed };
  }, [tailWagCount, isTeddyBeating, doorClosed]);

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
    scene.background = new THREE.Color(0x0c0b09);
    scene.fog = new THREE.FogExp2(0x0c0b09, 0.042);

    const envTex = applyStudioEnvironment(renderer, scene);
    addStudioLightingRig(scene, isSoftwareGl, 12);
    buildForestArena3D(scene, renderer, 18);

    const camera = new THREE.PerspectiveCamera(
      45,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      80
    );
    camera.position.set(0.5, 2.3, 6.2);
    camera.lookAt(0.2, 1.2, 0);

    // 3D Tilted Cabin
    const cabin = buildCabin3D();
    cabin.root.position.set(2.2, 0, -2.5);
    cabin.root.rotation.y = -Math.PI * 0.22;
    scene.add(cabin.root);

    // Warm porch lantern glow
    const porchLight = new THREE.PointLight(0xf59e0b, 2.0, 9, 2);
    porchLight.position.set(1.3, 2.2, -0.8);
    scene.add(porchLight);

    // 3D Elf Komen with Plush Teddy Bear & Leather Baton
    const komen = buildKomenElf3D();
    komen.root.add(createContactShadowMesh(0.75));
    komen.root.position.set(0.8, 0, 0.2);
    komen.root.rotation.y = -Math.PI * 0.48;
    scene.add(komen.root);

    // 3D Ninja Pavlík facing Komen
    const pavlik = buildNinjaPavlik3D(pavlikCustom);
    pavlik.root.add(createContactShadowMesh(0.9));
    pavlik.root.position.set(-1.35, 0, 0.35);
    pavlik.root.rotation.y = Math.PI * 0.45;
    scene.add(pavlik.root);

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

      // Tail wag
      const wagSpeed = s.tailWagCount > 0 ? 18 : 3.2;
      const wagAmp = s.tailWagCount > 0 ? 0.6 : 0.14;
      komen.tailGroup.rotation.y = Math.sin(elapsed * wagSpeed) * wagAmp;

      // Teddy bear baton whack animation
      if (s.isTeddyBeating) {
        komen.bearGroup.position.x = THREE.MathUtils.damp(komen.bearGroup.position.x, -0.4, 8, delta);
        komen.bearGroup.position.z = THREE.MathUtils.damp(komen.bearGroup.position.z, 0.9, 8, delta);
        komen.batonArm.rotation.x = Math.sin(elapsed * 26) * 1.1;
      } else {
        komen.bearGroup.position.x = THREE.MathUtils.damp(komen.bearGroup.position.x, 0.38, 6, delta);
        komen.bearGroup.position.z = THREE.MathUtils.damp(komen.bearGroup.position.z, 0.28, 6, delta);
        komen.batonArm.rotation.x = THREE.MathUtils.damp(komen.batonArm.rotation.x, 0, 6, delta);
      }

      // Cabin door slam when Komen shuts the door
      cabin.doorPivot.rotation.y = THREE.MathUtils.damp(
        cabin.doorPivot.rotation.y,
        s.doorClosed ? 0 : -1.35,
        8,
        delta
      );

      // Komen retreats inside once door closes
      komen.root.position.x = THREE.MathUtils.damp(komen.root.position.x, s.doorClosed ? 2.1 : 0.8, 5, delta);
      komen.root.position.z = THREE.MathUtils.damp(komen.root.position.z, s.doorClosed ? -2.2 : 0.2, 5, delta);
      komen.root.visible = !(s.doorClosed && komen.root.position.z < -1.8);

      pavlik.torso.position.y = 0.85 + Math.sin(elapsed * 2.2) * 0.02;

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
      <div className="w-full h-full flex items-center justify-center">
        <NinjaPavlikArt custom={pavlikCustom} size="lg" />
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full" />;
};
