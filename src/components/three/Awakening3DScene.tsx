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
  buildNinjaPavlik3D,
  buildForestArena3D,
} from './proceduralActors3d';
import { HonzikDragonArt } from '../art/HonzikDragonArt';
import { NinjaPavlikArt } from '../art/NinjaPavlikArt';

interface Awakening3DSceneProps {
  pavlikCustom: PavlikCustomization;
  hasStroked: boolean;
  isWingLifting: boolean;
}

export const Awakening3DScene: React.FC<Awakening3DSceneProps> = ({
  pavlikCustom,
  hasStroked,
  isWingLifting,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({ hasStroked, isWingLifting });
  useEffect(() => {
    stateRef.current = { hasStroked, isWingLifting };
  }, [hasStroked, isWingLifting]);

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
    scene.background = new THREE.Color(0x07130d);
    scene.fog = new THREE.FogExp2(0x07130d, 0.042);

    const envTex = applyStudioEnvironment(renderer, scene);
    const { keyLight, hemiLight } = addStudioLightingRig(scene, isSoftwareGl, 12);
    hemiLight.color.setHex(0x6ee7b7);
    keyLight.color.setHex(0xfef3c7);
    buildForestArena3D(scene, renderer, 18);

    const camera = new THREE.PerspectiveCamera(
      46,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      90
    );
    camera.position.set(0.3, 1.9, 4.9);
    camera.lookAt(0, 1.2, 0);

    // 3D Giant Honzík sheltering Ninja Pavlík
    const honzik = buildDragon3D('HONZIK');
    honzik.root.add(createContactShadowMesh(1.9));
    honzik.root.scale.setScalar(1.38);
    honzik.root.position.set(-1.35, 0, -0.35);
    honzik.root.rotation.y = Math.PI * 0.28;
    scene.add(honzik.root);

    // 3D Ninja Pavlík standing/waking beside Honzík's neck
    const pavlik = buildNinjaPavlik3D(pavlikCustom);
    pavlik.root.add(createContactShadowMesh(0.85));
    pavlik.root.position.set(1.05, 0, 0.55);
    pavlik.root.rotation.y = -Math.PI * 0.25;
    scene.add(pavlik.root);

    // Giant foreground Emerald Wing Canopy that rests low over the camera until lifted
    const wingCanopy = new THREE.Group();
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0x064e3b,
      roughness: 0.72,
      metalness: 0.12,
      side: THREE.DoubleSide,
    });
    const ribMat = new THREE.MeshStandardMaterial({
      color: 0x14532d,
      roughness: 0.55,
      metalness: 0.25,
    });
    const wingGeo = new THREE.PlaneGeometry(7.2, 3.6, 8, 4);
    const wingMesh = new THREE.Mesh(wingGeo, canopyMat);
    wingMesh.position.set(0, 1.65, 2.3);
    wingMesh.rotation.x = -0.18;
    wingCanopy.add(wingMesh);

    for (let r = -2; r <= 2; r++) {
      const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.03, 3.5, 6), ribMat);
      bone.position.set(r * 1.15, 1.65, 2.28);
      bone.rotation.z = r * 0.12;
      bone.rotation.x = -0.18;
      wingCanopy.add(bone);
    }
    scene.add(wingCanopy);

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

      // Canopy lifts high out of the frame once stroked
      const targetCanopyY = s.isWingLifting ? 4.8 : s.hasStroked ? 0.55 : 0;
      wingCanopy.position.y = THREE.MathUtils.damp(wingCanopy.position.y, targetCanopyY, 3.2, delta);
      wingCanopy.rotation.x = THREE.MathUtils.damp(
        wingCanopy.rotation.x,
        s.isWingLifting ? -0.85 : 0,
        3.2,
        delta
      );

      // Honzík gentle yawn / head nod & wing raise
      honzik.neck.rotation.x = THREE.MathUtils.damp(
        honzik.neck.rotation.x,
        s.isWingLifting ? -0.22 : s.hasStroked ? 0.18 : 0.3,
        4,
        delta
      );
      honzik.leftWing.rotation.z = THREE.MathUtils.damp(
        honzik.leftWing.rotation.z,
        s.isWingLifting ? 0.65 : -0.15,
        3.5,
        delta
      );
      honzik.rightWing.rotation.z = THREE.MathUtils.damp(
        honzik.rightWing.rotation.z,
        s.isWingLifting ? -0.65 : 0.25,
        3.5,
        delta
      );

      // Pavlík waking idle + reaching arm when stroking
      pavlik.leftArm.rotation.x = THREE.MathUtils.damp(
        pavlik.leftArm.rotation.x,
        s.hasStroked && !s.isWingLifting ? -0.85 : 0,
        6,
        delta
      );
      pavlik.torso.position.y = 0.85 + Math.sin(elapsed * 2.2) * 0.025;

      // Morning light brightens as wing opens
      keyLight.intensity = THREE.MathUtils.damp(
        keyLight.intensity,
        s.isWingLifting ? 2.4 : 0.85,
        3,
        delta
      );

      const camZ = s.isWingLifting ? 6.1 : 4.9;
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camZ, 3, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, s.isWingLifting ? 2.2 : 1.75, 3, delta);
      camera.lookAt(0, 1.25, 0);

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
      <div className="w-full h-full flex items-center justify-center gap-8">
        <HonzikDragonArt size="lg" pose="neck_extend" />
        <NinjaPavlikArt custom={pavlikCustom} size="lg" />
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full" />;
};
