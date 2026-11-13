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
  buildDragon3D,
  buildForestArena3D,
  buildRedArrow3D,
  buildShlahounyCluster3D,
  buildCabin3D,
  NinjaPavlikRig,
  Dragon3DRig,
} from './proceduralActors3d';
import { NinjaPavlikArt } from '../art/NinjaPavlikArt';
import { HonzikDragonArt } from '../art/HonzikDragonArt';
import { OhnivakDragonArt } from '../art/OhnivakDragonArt';

interface ForestExplore3DSceneProps {
  hero: 'PAVLIK' | 'HONZIK' | 'OHNIVAK';
  pavlikCustom?: PavlikCustomization;
  progressRatio: number; // 0 (start) -> 1 (goal reached)
  lateralOffset?: number; // -1..1
  isWalking: boolean;
  isTrapped?: boolean;
  showCabinAtEnd?: boolean;
  meadowStage?: boolean;
  honzikGaze?: 'AWAY' | 'LOOKING';
  isHiding?: boolean;
}

export const ForestExplore3DScene: React.FC<ForestExplore3DSceneProps> = ({
  hero,
  pavlikCustom,
  progressRatio,
  lateralOffset = 0,
  isWalking,
  isTrapped = false,
  showCabinAtEnd = false,
  meadowStage = false,
  honzikGaze = 'AWAY',
  isHiding = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    progressRatio,
    lateralOffset,
    isWalking,
    isTrapped,
    showCabinAtEnd,
    meadowStage,
    honzikGaze,
    isHiding,
  });

  useEffect(() => {
    stateRef.current = {
      progressRatio,
      lateralOffset,
      isWalking,
      isTrapped,
      showCabinAtEnd,
      meadowStage,
      honzikGaze,
      isHiding,
    };
  }, [
    progressRatio,
    lateralOffset,
    isWalking,
    isTrapped,
    showCabinAtEnd,
    meadowStage,
    honzikGaze,
    isHiding,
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
    const bgHex = hero === 'OHNIVAK' ? 0x120906 : 0x05110b;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.044);

    const envTex = applyStudioEnvironment(renderer, scene);
    addStudioLightingRig(scene, isSoftwareGl, 12);
    buildForestArena3D(scene, renderer, 20);

    const camera = new THREE.PerspectiveCamera(
      48,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      90
    );
    camera.position.set(0, 2.5, 6.2);
    camera.lookAt(0, 1.1, 0);

    // Active Hero 3D Rig
    let pavlikRig: NinjaPavlikRig | null = null;
    let dragonRig: Dragon3DRig | null = null;
    const heroGroup = new THREE.Group();

    if (hero === 'PAVLIK' && pavlikCustom) {
      pavlikRig = buildNinjaPavlik3D(pavlikCustom);
      pavlikRig.root.add(createContactShadowMesh(0.95));
      pavlikRig.root.rotation.y = Math.PI; // Facing away/forward into forest (-Z)
      heroGroup.add(pavlikRig.root);
    } else {
      dragonRig = buildDragon3D(hero === 'OHNIVAK' ? 'OHNIVAK' : 'HONZIK');
      dragonRig.root.add(createContactShadowMesh(1.4));
      dragonRig.root.rotation.y = Math.PI;
      if (hero === 'HONZIK') dragonRig.root.scale.setScalar(1.22);
      heroGroup.add(dragonRig.root);
    }
    scene.add(heroGroup);

    // Glowing Red Navigation Arrow above Hero
    const redArrow = buildRedArrow3D();
    redArrow.position.set(0, hero === 'PAVLIK' ? 2.6 : 3.2, -1.2);
    scene.add(redArrow);

    // 3D Shlahouny Vines wrapping hero when trapped
    const vineTrap = buildShlahounyCluster3D(1.15, 1.6);
    vineTrap.visible = false;
    heroGroup.add(vineTrap);

    // Distant Tilted Cabin ahead in forest (slides closer as progressRatio -> 1)
    const cabin = showCabinAtEnd ? buildCabin3D() : null;
    if (cabin) {
      cabin.root.position.set(0, 0, -14);
      cabin.root.scale.setScalar(0.85);
      cabin.root.visible = false;
      scene.add(cabin.root);
    }

    // Scorch Ember Rings for Ohnivák
    const embers: THREE.Mesh[] = [];
    if (hero === 'OHNIVAK') {
      const emberMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xef4444,
        emissiveIntensity: 2.0,
        roughness: 0.4,
      });
      for (let i = 0; i < 6; i++) {
        const em = new THREE.Mesh(new THREE.CircleGeometry(0.32, 12), emberMat);
        em.rotation.x = -Math.PI / 2;
        em.position.set((i % 2 === 0 ? -0.35 : 0.35), 0.03, 0.8 + i * 0.7);
        scene.add(em);
        embers.push(em);
      }
    }

    // Giant Honzík & Bushes for Ohnivák Meadow Stealth stage
    let meadowHonzik: Dragon3DRig | null = null;
    let hidingBush: THREE.Group | null = null;
    if (hero === 'OHNIVAK') {
      meadowHonzik = buildDragon3D('HONZIK');
      meadowHonzik.root.scale.setScalar(1.55);
      meadowHonzik.root.position.set(0, 0, -6.5);
      meadowHonzik.root.visible = false;
      scene.add(meadowHonzik.root);

      hidingBush = new THREE.Group();
      const bushMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.9 });
      for (let b = 0; b < 5; b++) {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), bushMat);
        puff.position.set((b - 2) * 0.55, 0.55, 0.65);
        puff.scale.set(1.1, 0.9, 1);
        puff.castShadow = true;
        hidingBush.add(puff);
      }
      hidingBush.visible = false;
      scene.add(hidingBush);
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
    let walkPhase = 0;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const s = stateRef.current;

      heroGroup.position.x = THREE.MathUtils.damp(
        heroGroup.position.x,
        s.lateralOffset * 2.2,
        6,
        delta
      );

      // Hide crouch in Ohnivák meadow
      heroGroup.position.y = THREE.MathUtils.damp(
        heroGroup.position.y,
        s.meadowStage && s.isHiding ? -0.45 : 0,
        8,
        delta
      );

      if (s.isWalking) {
        walkPhase += delta * 14;
        if (pavlikRig) {
          pavlikRig.leftLeg.rotation.x = Math.sin(walkPhase) * 0.55;
          pavlikRig.rightLeg.rotation.x = -Math.sin(walkPhase) * 0.55;
          pavlikRig.leftArm.rotation.x = -Math.sin(walkPhase) * 0.4;
          pavlikRig.rightArm.rotation.x = -0.55 + Math.sin(walkPhase) * 0.3;
        }
        if (dragonRig) {
          dragonRig.body.position.y = 1.05 + Math.abs(Math.sin(walkPhase)) * 0.08;
          dragonRig.leftWing.rotation.z = Math.sin(walkPhase * 0.5) * 0.14;
          dragonRig.rightWing.rotation.z = -dragonRig.leftWing.rotation.z;
        }
      } else {
        if (pavlikRig) {
          pavlikRig.leftLeg.rotation.x = THREE.MathUtils.damp(pavlikRig.leftLeg.rotation.x, 0, 8, delta);
          pavlikRig.rightLeg.rotation.x = THREE.MathUtils.damp(pavlikRig.rightLeg.rotation.x, 0, 8, delta);
          pavlikRig.torso.position.y = 0.85 + Math.sin(elapsed * 2.2) * 0.025;
        }
        if (dragonRig) {
          dragonRig.body.position.y = 1.05 + Math.sin(elapsed * 2.2) * 0.04;
          dragonRig.neck.rotation.x = Math.sin(elapsed * 1.6) * 0.07;
        }
      }

      // Red arrow grows & bobs ahead
      const arrowScale = 0.75 + s.progressRatio * 0.95;
      redArrow.visible = !s.meadowStage;
      redArrow.position.x = heroGroup.position.x;
      redArrow.position.y = (hero === 'PAVLIK' ? 2.45 : 3.05) + Math.sin(elapsed * 3.5) * 0.12;
      redArrow.scale.setScalar(arrowScale);

      // Vine trap visibility
      vineTrap.visible = Boolean(s.isTrapped);
      if (s.isTrapped) {
        vineTrap.rotation.y = elapsed * 1.6;
      }

      // Embers scroll slightly with footsteps
      embers.forEach((em, idx) => {
        em.visible = !s.meadowStage;
        const pulse = 0.85 + Math.sin(elapsed * 5 + idx) * 0.18;
        em.scale.setScalar(pulse);
      });

      // Cabin approaches when near 0m
      if (cabin) {
        cabin.root.visible = s.progressRatio > 0.72;
        if (cabin.root.visible) {
          const z = -12 + (s.progressRatio - 0.72) * 24;
          cabin.root.position.z = Math.min(-4.2, z);
        }
      }

      // Ohnivák meadow Honzík gaze
      if (meadowHonzik && hidingBush) {
        meadowHonzik.root.visible = Boolean(s.meadowStage);
        hidingBush.visible = Boolean(s.meadowStage);
        if (s.meadowStage) {
          const targetRot = s.honzikGaze === 'LOOKING' ? 0 : Math.PI;
          meadowHonzik.root.rotation.y = THREE.MathUtils.damp(
            meadowHonzik.root.rotation.y,
            targetRot,
            5,
            delta
          );
          hidingBush.position.x = heroGroup.position.x;
        }
      }

      // Smooth follow camera
      camera.position.x = THREE.MathUtils.damp(camera.position.x, heroGroup.position.x * 0.65, 5, delta);
      camera.lookAt(heroGroup.position.x, 1.15, -1.5);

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
  }, [hero, pavlikCustom, showCabinAtEnd]);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        {hero === 'PAVLIK' && pavlikCustom && <NinjaPavlikArt custom={pavlikCustom} size="lg" isWalking={isWalking} />}
        {hero === 'HONZIK' && <HonzikDragonArt size="xl" isWalking={isWalking} />}
        {hero === 'OHNIVAK' && <OhnivakDragonArt size="xl" isWalking={isWalking} />}
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full" />;
};
