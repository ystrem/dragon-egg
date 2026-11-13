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
  buildRedKnight3D,
  buildMagmaPortal3D,
  buildDragonEgg3D,
  buildDragon3D,
  RedKnight3DRig,
} from './proceduralActors3d';
import { MapataDragonArt } from '../art/MapataDragonArt';

interface IntroCutscene3DProps {
  onStageChange: (stage: 'KIDNAPPING' | 'DRAGON_RAGE') => void;
  onSubtitleChange: (subtitle: string) => void;
  onRoarStart: () => void;
  onComplete: () => void;
  onPortalCollapseSound: () => void;
  onDragonLandSound: () => void;
  onDragonRoarSound: () => void;
}

export const IntroCutscene3D: React.FC<IntroCutscene3DProps> = ({
  onStageChange,
  onSubtitleChange,
  onRoarStart,
  onComplete,
  onPortalCollapseSound,
  onDragonLandSound,
  onDragonRoarSound,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const cbRef = useRef({
    onStageChange,
    onSubtitleChange,
    onRoarStart,
    onComplete,
    onPortalCollapseSound,
    onDragonLandSound,
    onDragonRoarSound,
  });
  useEffect(() => {
    cbRef.current = {
      onStageChange,
      onSubtitleChange,
      onRoarStart,
      onComplete,
      onPortalCollapseSound,
      onDragonLandSound,
      onDragonRoarSound,
    };
  }, [
    onStageChange,
    onSubtitleChange,
    onRoarStart,
    onComplete,
    onPortalCollapseSound,
    onDragonLandSound,
    onDragonRoarSound,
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
    scene.background = new THREE.Color(0x050914);
    scene.fog = new THREE.FogExp2(0x050914, 0.028);

    const envTex = applyStudioEnvironment(renderer, scene);
    const { keyLight } = addStudioLightingRig(scene, isSoftwareGl, 14);
    keyLight.color.setHex(0xcbd5ff); // Moonlight key
    keyLight.intensity = 1.65;

    const camera = new THREE.PerspectiveCamera(
      46,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      120
    );
    camera.position.set(0, 3.6, 11.5);
    camera.lookAt(0, 1.2, 0);

    // Rocky midnight plateau
    const plateauMat = new THREE.MeshStandardMaterial({
      color: 0x161922,
      roughness: 0.9,
      metalness: 0.08,
    });
    const ground = new THREE.Mesh(new THREE.CircleGeometry(36, 48), plateauMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Perimeter craggy rocks & distant stars via InstancedMesh
    const rockGeo = new THREE.DodecahedronGeometry(0.9, 0);
    rockGeo.translate(0, 0.4, 0);
    const rockInst = new THREE.InstancedMesh(rockGeo, plateauMat, 28);
    rockInst.castShadow = true;
    rockInst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const dist = 10 + (i % 4) * 3.5;
      const sc = 0.7 + ((i * 23) % 45) / 100;
      dummy.position.set(Math.cos(a) * dist, 0, Math.sin(a) * dist - 2);
      dummy.rotation.set(i * 0.3, i * 0.9, 0);
      dummy.scale.set(sc * 1.4, sc * 0.9, sc);
      dummy.updateMatrix();
      rockInst.setMatrixAt(i, dummy.matrix);
    }
    rockInst.instanceMatrix.needsUpdate = true;
    rockInst.computeBoundingSphere();
    scene.add(rockInst);

    const starGeo = new THREE.OctahedronGeometry(0.08, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    const stars = new THREE.InstancedMesh(starGeo, starMat, 70);
    for (let i = 0; i < 70; i++) {
      const ang = (i * 2.3999) % (Math.PI * 2);
      const rad = 22 + (i % 15) * 1.6;
      const y = 7 + (i % 11) * 1.8;
      dummy.position.set(Math.cos(ang) * rad, y, -25 - (i % 8) * 3);
      dummy.scale.setScalar(0.6 + (i % 4) * 0.25);
      dummy.updateMatrix();
      stars.setMatrixAt(i, dummy.matrix);
    }
    stars.instanceMatrix.needsUpdate = true;
    stars.computeBoundingSphere();
    scene.add(stars);

    // Glowing Full Moon in 3D Sky
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xf1f5f9 })
    );
    moon.position.set(9.5, 11.5, -28);
    scene.add(moon);

    const moonLight = new THREE.DirectionalLight(0xbfd4ff, 0.85);
    moonLight.position.set(9.5, 11.5, -20);
    scene.add(moonLight);

    // 3D Magma Portal at x = 4.2
    const portalX = 4.2;
    const portal = buildMagmaPortal3D(1.15);
    portal.root.position.set(portalX, 0, 0);
    portal.root.rotation.y = -Math.PI * 0.38;
    portal.root.scale.setScalar(0.001);
    scene.add(portal.root);

    // Scorched crater disc (appears after portal closes)
    const craterMat = new THREE.MeshStandardMaterial({
      color: 0x09090b,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.45,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const crater = new THREE.Mesh(new THREE.RingGeometry(0.15, 2.35, 32), craterMat);
    crater.rotation.x = -Math.PI / 2;
    crater.position.set(portalX, 0.03, 0);
    crater.visible = false;
    scene.add(crater);

    // 9 Marching Red Knights in 3D + Black Dragon Egg carried by knight #4
    const knights: RedKnight3DRig[] = [];
    for (let i = 0; i < 9; i++) {
      const k = buildRedKnight3D();
      k.root.add(createContactShadowMesh(0.7));
      k.root.rotation.y = Math.PI / 2; // Marching right along +X
      k.root.position.set(-10.5 - i * 1.1, 0, ((i % 3) - 1) * 0.45);
      scene.add(k.root);
      knights.push(k);
    }

    const dragonEgg = buildDragonEgg3D();
    dragonEgg.scale.setScalar(0.42);
    dragonEgg.position.set(0, 1.05, 0.45);
    knights[4].torso.add(dragonEgg);

    // 3D Mapata Black Dragon (Stage 2)
    const mapata = buildDragon3D('MAPATA');
    mapata.root.add(createContactShadowMesh(1.8));
    mapata.root.scale.setScalar(1.35);
    mapata.root.position.set(portalX, 12, 0);
    mapata.root.rotation.y = -Math.PI * 0.25;
    mapata.root.visible = false;
    scene.add(mapata.root);

    // 3D Pitiful Roar Shockwave Rings
    const shockwaves: THREE.Mesh[] = [];
    const swMat = new THREE.MeshBasicMaterial({
      color: 0xd8b4fe,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 4; i++) {
      const sw = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.9, 32), swMat.clone());
      sw.position.set(portalX, 2.3, 0.4);
      sw.visible = false;
      scene.add(sw);
      shockwaves.push(sw);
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

    let currentStage: 'KIDNAPPING' | 'DRAGON_RAGE' = 'KIDNAPPING';
    let stageStartElapsed = 0;
    let subtitleStep = -1;
    let portalSnapPlayed = false;
    let dragonLandPlayed = false;
    let dragonRoarPlayed = false;
    let completedSent = false;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const totalElapsed = clock.getElapsedTime();
      const stageElapsed = totalElapsed - stageStartElapsed;

      if (currentStage === 'KIDNAPPING') {
        if (stageElapsed < 3.5 && subtitleStep !== 0) {
          subtitleStep = 0;
          cbRef.current.onSubtitleChange(
            'Kamera sleduje 9 rytířů v rudé zbroji – hubení s dlouhýma nohama a masivními pažemi.'
          );
        } else if (stageElapsed >= 3.5 && stageElapsed < 8 && subtitleStep !== 1) {
          subtitleStep = 1;
          cbRef.current.onSubtitleChange(
            'Nesou malé černé dračí vejce. Před nimi se otevírá plamenný magmový portál!'
          );
        } else if (stageElapsed >= 8 && subtitleStep !== 2) {
          subtitleStep = 2;
          cbRef.current.onSubtitleChange(
            'Rytíři vpochodují do portálu. Portál se s hlasitým lupnutím zhroutí a zmizí...'
          );
        }

        // Portal open/close scale
        const openScale = Math.min(1, Math.max(0.001, (stageElapsed - 2.3) / 1.4));
        const isClosing = stageElapsed > 9.5;
        const pScale = isClosing
          ? Math.max(0.001, 1 - (stageElapsed - 9.5) / 0.55)
          : openScale;
        portal.root.scale.setScalar(pScale);
        portal.outerRing.rotation.z = totalElapsed * 1.4;
        portal.innerRing.rotation.z = -totalElapsed * 2.2;
        portal.sparks.rotation.z = totalElapsed * 2.0;

        if (isClosing && !portalSnapPlayed) {
          portalSnapPlayed = true;
          cbRef.current.onPortalCollapseSound();
        }
        if (stageElapsed > 9.8) {
          crater.visible = true;
        }

        // March 9 Red Knights in 3D toward portalX
        const progress = stageElapsed / 10.0;
        const marchSpan = 16.5;
        knights.forEach((k, idx) => {
          const x = -10.0 + progress * marchSpan - idx * 1.05;
          k.root.position.x = x;
          k.root.visible = x < portalX + 0.15;

          const stride = Math.sin(stageElapsed * 7.5 + idx * 0.7);
          k.leftLeg.rotation.x = stride * 0.48;
          k.rightLeg.rotation.x = -stride * 0.48;
          k.leftArm.rotation.x = -stride * 0.35;
          k.rightArm.rotation.x = stride * 0.35;
          k.torso.position.y = 0.95 + Math.abs(Math.sin(stageElapsed * 7.5 + idx)) * 0.04;
        });

        // Smooth panning camera tracking the column & portal
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          Math.min(2.2, -3.5 + stageElapsed * 0.65),
          3.2,
          delta
        );
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 3.2, 3, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 10.8, 3, delta);
        camera.lookAt(camera.position.x + 1.2, 1.4, 0);

        if (stageElapsed > 11.5) {
          currentStage = 'DRAGON_RAGE';
          stageStartElapsed = totalElapsed;
          subtitleStep = -1;
          portal.root.visible = false;
          crater.visible = true;
          mapata.root.visible = true;
          knights.forEach((k) => {
            k.root.visible = false;
          });
          cbRef.current.onStageChange('DRAGON_RAGE');
        }
      } else {
        // STAGE 2: DRAGON_RAGE
        if (stageElapsed < 2.0 && subtitleStep !== 3) {
          subtitleStep = 3;
          cbRef.current.onSubtitleChange(
            '1 vteřinu po zmizení portálu na stejné místo dopadne obrovský černý drak Mapata!'
          );
          if (!dragonLandPlayed) {
            dragonLandPlayed = true;
            cbRef.current.onDragonLandSound();
          }
        } else if (stageElapsed >= 2.0 && stageElapsed < 5.5 && subtitleStep !== 4) {
          subtitleStep = 4;
          cbRef.current.onSubtitleChange(
            'Kamera sleduje jeho svalnaté nohy, dlouhý krk, vyceněné tesáky s jedem a škorpioní bodec!'
          );
        } else if (stageElapsed >= 5.5 && subtitleStep !== 5) {
          subtitleStep = 5;
          cbRef.current.onSubtitleChange(
            'Vycítil, že dračí vejce je pryč. Zakloní hlavu na silných nohách a vydá ŽALOSTNÝ ŘEV plný žalu a bolesti!'
          );
          if (!dragonRoarPlayed) {
            dragonRoarPlayed = true;
            cbRef.current.onDragonRoarSound();
            cbRef.current.onRoarStart();
          }
        }

        // Mapata heavy landing slam from sky
        const dropY = Math.max(0, 12 * Math.max(0, 1 - stageElapsed * 1.45));
        mapata.root.position.y = dropY;
        const impactShake = stageElapsed > 0.6 && stageElapsed < 1.3 ? Math.sin(stageElapsed * 55) * 0.14 : 0;

        // Wing beat & neck tilt on roar
        const roaring = stageElapsed > 5.4;
        mapata.leftWing.rotation.z = roaring
          ? 0.45 + Math.sin(totalElapsed * 7) * 0.15
          : Math.sin(totalElapsed * 3.5) * 0.25;
        mapata.rightWing.rotation.z = -mapata.leftWing.rotation.z;
        mapata.neck.rotation.x = THREE.MathUtils.damp(
          mapata.neck.rotation.x,
          roaring ? -0.48 : 0.05,
          5,
          delta
        );
        mapata.tail.rotation.x = THREE.MathUtils.damp(
          mapata.tail.rotation.x,
          roaring ? 0.68 : 0.1,
          5,
          delta
        );

        // Expanding shockwaves on roar
        shockwaves.forEach((sw, idx) => {
          sw.visible = roaring;
          if (roaring) {
            const p = ((stageElapsed - 5.4) * 1.4 + idx * 0.25) % 1;
            const scale = 0.6 + p * 6.5;
            sw.scale.setScalar(scale);
            (sw.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - p) * 0.72);
            sw.lookAt(camera.position);
          }
        });

        camera.position.x = THREE.MathUtils.damp(camera.position.x, portalX - 2.6 + impactShake, 4, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 2.7 + impactShake * 0.6, 4, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 7.6, 4, delta);
        camera.lookAt(portalX, 1.85, 0);

        if (stageElapsed > 10.0 && !completedSent) {
          completedSent = true;
          cbRef.current.onComplete();
          return;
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
  }, []);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#060913]">
        <MapataDragonArt size="xl" pose="tail_raise" />
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full" />;
};
