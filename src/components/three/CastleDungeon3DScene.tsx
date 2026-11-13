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
  buildCharosa3D,
  buildRedKnight3D,
  buildCastleOskuter3D,
  buildMagmaPortal3D,
  buildNinjaPavlik3D,
  buildShlahounyCluster3D,
  buildForestArena3D,
  Charosa3DRig,
  RedKnight3DRig,
} from './proceduralActors3d';
import { OhnivakDragonArt } from '../art/OhnivakDragonArt';
import { MapataDragonArt } from '../art/MapataDragonArt';
import { NinjaPavlikArt } from '../art/NinjaPavlikArt';

interface CastleDungeon3DSceneProps {
  mode: 'OSKUTER_TRAP' | 'MAPATA_CAVE' | 'DUNGEON_SPLIT';
  subStage: string;
  pavlikCustom?: PavlikCustomization;
  isWalking?: boolean;
  isTrapped?: boolean;
  isHonzikDead?: boolean;
  cryCount?: number;
  mazeSteps?: number;
  doorPushPower?: number;
}

const DEFAULT_PAVLIK: PavlikCustomization = {
  suitColor: 'Červená',
  eyeColor: 'Rudá',
  hairColor: 'Černé',
  weapon: 'Kopí',
};

export const CastleDungeon3DScene: React.FC<CastleDungeon3DSceneProps> = ({
  mode,
  subStage,
  pavlikCustom = DEFAULT_PAVLIK,
  isWalking = false,
  isTrapped = false,
  isHonzikDead = false,
  cryCount = 0,
  mazeSteps = 0,
  doorPushPower = 0,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    subStage,
    isWalking,
    isTrapped,
    isHonzikDead,
    cryCount,
    mazeSteps,
    doorPushPower,
  });

  useEffect(() => {
    stateRef.current = {
      subStage,
      isWalking,
      isTrapped,
      isHonzikDead,
      cryCount,
      mazeSteps,
      doorPushPower,
    };
  }, [subStage, isWalking, isTrapped, isHonzikDead, cryCount, mazeSteps, doorPushPower]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !isWebGLAvailable()) {
      setWebglFailed(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createStudioRenderer(container, isSoftwareGl);
    if (mode === 'DUNGEON_SPLIT') {
      renderer.setScissorTest(true);
    }
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(mode === 'MAPATA_CAVE' ? 0x0b0709 : 0x09080c);
    scene.fog = new THREE.FogExp2(mode === 'MAPATA_CAVE' ? 0x0b0709 : 0x09080c, 0.038);

    const envTex = applyStudioEnvironment(renderer, scene);
    addStudioLightingRig(scene, isSoftwareGl, 14);
    buildForestArena3D(scene, renderer, 18);

    // Mode-specific Three.js objects
    const camMain = new THREE.PerspectiveCamera(46, 2, 0.1, 90);
    camMain.position.set(0, 2.8, 7.2);
    camMain.lookAt(0, 1.2, 0);

    // DUNGEON_SPLIT dual cameras
    const camLeft = new THREE.PerspectiveCamera(46, 1, 0.1, 80);
    const camRight = new THREE.PerspectiveCamera(46, 1, 0.1, 80);

    const castle = mode === 'OSKUTER_TRAP' ? buildCastleOskuter3D(0.95) : null;
    if (castle) {
      castle.root.position.set(0, 0, -5.5);
      scene.add(castle.root);
    }

    const ohnivak = mode === 'OSKUTER_TRAP' ? buildDragon3D('OHNIVAK') : null;
    if (ohnivak) {
      ohnivak.root.add(createContactShadowMesh(1.4));
      ohnivak.root.position.set(-2.2, 0, 0.6);
      ohnivak.root.rotation.y = Math.PI * 0.4;
      scene.add(ohnivak.root);
    }

    const trapKnights: RedKnight3DRig[] = [];
    const trapCharosas: Charosa3DRig[] = [];
    let fallingNet: THREE.Mesh | null = null;
    let fireCone: THREE.Mesh | null = null;

    if (mode === 'OSKUTER_TRAP') {
      for (let i = 0; i < 4; i++) {
        const k = buildRedKnight3D();
        k.root.add(createContactShadowMesh(0.7));
        const ang = (i / 4) * Math.PI * 2;
        k.root.position.set(Math.cos(ang) * 2.2, 0, Math.sin(ang) * 2.2);
        k.root.lookAt(0, 0, 0);
        scene.add(k.root);
        trapKnights.push(k);
      }

      const netGeo = new THREE.CylinderGeometry(1.6, 2.2, 1.5, 12, 4, true);
      const netMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        wireframe: true,
        roughness: 0.35,
        metalness: 0.85,
      });
      fallingNet = new THREE.Mesh(netGeo, netMat);
      fallingNet.position.set(0, 2.4, 0);
      scene.add(fallingNet);

      for (let c = 0; c < 3; c++) {
        const ch = buildCharosa3D();
        ch.root.position.set(2.3, 0, (c - 1) * 1.4);
        ch.root.rotation.y = -Math.PI * 0.5;
        ch.root.visible = false;
        scene.add(ch.root);
        trapCharosas.push(ch);
      }

      const coneGeo = new THREE.ConeGeometry(1.05, 3.8, 14);
      coneGeo.rotateZ(-Math.PI / 2);
      coneGeo.translate(1.9, 0, 0);
      fireCone = new THREE.Mesh(
        coneGeo,
        new THREE.MeshBasicMaterial({
          color: 0xf97316,
          transparent: true,
          opacity: 0.72,
        })
      );
      fireCone.position.set(-0.6, 1.5, 0.3);
      fireCone.visible = false;
      scene.add(fireCone);
    }

    // MAPATA_CAVE actors
    const mapata = mode === 'MAPATA_CAVE' ? buildDragon3D('MAPATA') : null;
    const cavePortal = mode === 'MAPATA_CAVE' ? buildMagmaPortal3D(1.1) : null;
    const caveVines = mode === 'MAPATA_CAVE' ? buildShlahounyCluster3D(1.15, 1.55) : null;
    const caveCharosas: Charosa3DRig[] = [];
    if (mode === 'MAPATA_CAVE' && mapata && cavePortal && caveVines) {
      mapata.root.add(createContactShadowMesh(1.4));
      mapata.root.position.set(-1.4, 0, 0.5);
      mapata.root.rotation.y = Math.PI * 0.45;
      scene.add(mapata.root);

      caveVines.visible = false;
      mapata.root.add(caveVines);

      cavePortal.root.position.set(2.8, 0, -2.2);
      cavePortal.root.rotation.y = -Math.PI * 0.35;
      cavePortal.root.visible = false;
      scene.add(cavePortal.root);

      for (let c = 0; c < 10; c++) {
        const ch = buildCharosa3D();
        ch.root.scale.setScalar(0.75);
        const col = c % 5;
        const row = Math.floor(c / 5);
        ch.root.position.set(1.6 + col * 0.8, 0, -1.6 + row * 1.4);
        ch.root.rotation.y = -Math.PI * 0.45;
        ch.root.visible = false;
        scene.add(ch.root);
        caveCharosas.push(ch);
      }
    }

    // DUNGEON_SPLIT actors (Pavlík left, Honzík right inside stone dungeon + iron cage + wooden exit door)
    const dungeonPavlik = mode === 'DUNGEON_SPLIT' ? buildNinjaPavlik3D(pavlikCustom) : null;
    const dungeonHonzik = mode === 'DUNGEON_SPLIT' ? buildDragon3D('HONZIK') : null;
    const dungeonKnights: RedKnight3DRig[] = [];
    const cageGroup = new THREE.Group();
    const exitDoorGroup = new THREE.Group();

    if (mode === 'DUNGEON_SPLIT' && dungeonPavlik && dungeonHonzik) {
      dungeonPavlik.root.add(createContactShadowMesh(0.85));
      dungeonPavlik.root.position.set(-3.2, 0, 0.2);
      dungeonPavlik.root.rotation.y = Math.PI * 0.15;
      scene.add(dungeonPavlik.root);

      dungeonHonzik.root.add(createContactShadowMesh(1.3));
      dungeonHonzik.root.position.set(3.2, 0, 0.2);
      dungeonHonzik.root.rotation.y = -Math.PI * 0.15;
      scene.add(dungeonHonzik.root);

      // Suspended iron cage bars
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x52525b, metalness: 0.85, roughness: 0.35 });
      for (let i = -4; i <= 4; i++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.8, 6), ironMat);
        bar.position.set(i * 1.1, 1.4, 1.8);
        cageGroup.add(bar);
      }
      scene.add(cageGroup);

      // Massive Wooden Exit Door (EXIT_DOOR phase)
      const doorMesh = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 3.6, 0.35),
        new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 })
      );
      doorMesh.position.set(0, 1.8, -2.5);
      exitDoorGroup.add(doorMesh);
      exitDoorGroup.visible = false;
      scene.add(exitDoorGroup);

      for (let i = 0; i < 4; i++) {
        const k = buildRedKnight3D();
        k.root.add(createContactShadowMesh(0.7));
        k.root.position.set(-2.4 + i * 1.6, 0, -1.2);
        k.root.visible = false;
        scene.add(k.root);
        dungeonKnights.push(k);
      }
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, mode === 'DUNGEON_SPLIT' ? camLeft : camMain);
    }

    const handleResize = () => {
      if (!container) return;
      renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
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

      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);

      if (mode === 'OSKUTER_TRAP' && castle && ohnivak) {
        const isTrapAnim = s.subStage === 'ANIMATION_TRAP';
        const isWalk = s.subStage === 'OHNIVAK_WALK';
        const isCharosaStage = s.subStage === 'CHAROSA_FIRE_BLAST';

        castle.root.visible = isTrapAnim;
        castle.gateGroup.position.y = isTrapAnim ? THREE.MathUtils.damp(castle.gateGroup.position.y, 2.4, 3, delta) : 0;
        trapKnights.forEach((k, idx) => {
          k.root.visible = isTrapAnim;
          k.rightArm.rotation.x = -0.8 + Math.sin(elapsed * 4 + idx) * 0.25;
        });
        if (fallingNet) {
          fallingNet.visible = isTrapAnim;
          fallingNet.position.y = 0.85 + Math.abs(Math.sin(elapsed * 2.5)) * 0.3;
        }

        ohnivak.root.visible = isWalk || isCharosaStage;
        ohnivak.body.position.y = 1.05 + Math.sin(elapsed * 2.6) * 0.05;
        trapCharosas.forEach((ch, idx) => {
          ch.root.visible = isCharosaStage;
          if (ch.root.visible) {
            ch.tailGroup.rotation.x = Math.sin(elapsed * 5 + idx) * 0.3;
          }
        });
        if (fireCone) {
          fireCone.visible = isCharosaStage;
          fireCone.scale.x = 0.85 + Math.sin(elapsed * 16) * 0.15;
        }

        camMain.aspect = w / h;
        camMain.updateProjectionMatrix();
        camMain.position.set(0, 2.8, isTrapAnim ? 7.8 : 6.6);
        camMain.lookAt(0, 1.15, 0);
        renderer.render(scene, camMain);
      } else if (mode === 'MAPATA_CAVE' && mapata && cavePortal && caveVines) {
        const isPortal = s.subStage === 'CAVE_PORTAL' || s.subStage === 'RUN_EAST';
        cavePortal.root.visible = isPortal;
        cavePortal.outerRing.rotation.z = elapsed * 1.6;
        cavePortal.innerRing.rotation.z = -elapsed * 2.4;
        caveVines.visible = s.isTrapped;

        caveCharosas.forEach((ch, idx) => {
          ch.root.visible = isPortal;
          if (ch.root.visible) {
            ch.body.position.y = 0.88 + Math.abs(Math.sin(elapsed * 4 + idx)) * 0.08;
          }
        });

        mapata.root.rotation.y = s.subStage === 'RUN_EAST' ? -Math.PI * 0.5 : Math.PI * 0.45;
        mapata.tail.rotation.x = s.subStage === 'CAVE_PORTAL' ? 0.65 : Math.sin(elapsed * 3) * 0.18;
        if (s.isWalking) {
          mapata.body.position.y = 1.05 + Math.abs(Math.sin(elapsed * 14)) * 0.08;
        }

        camMain.aspect = w / h;
        camMain.updateProjectionMatrix();
        camMain.position.set(0, 2.7, 7.2);
        camMain.lookAt(0.2, 1.1, 0);
        renderer.render(scene, camMain);
      } else if (mode === 'DUNGEON_SPLIT' && dungeonPavlik && dungeonHonzik) {
        const inCage = s.subStage === 'TRICK_CAGE';
        const isMaze = s.subStage === 'MAZE_SEARCH';
        const isExit = s.subStage === 'EXIT_DOOR';

        cageGroup.visible = inCage;
        exitDoorGroup.visible = isExit;
        dungeonKnights.forEach((k) => {
          k.root.visible = s.subStage === 'TEĎ_ATTACK' || isExit;
        });

        // Left: Pavlík poses
        dungeonPavlik.torso.position.y = inCage
          ? 0.58 + Math.sin(elapsed * 8) * 0.03
          : 0.85 + Math.sin(elapsed * 3) * 0.03;
        dungeonPavlik.rightArm.rotation.x = s.subStage === 'TEĎ_ATTACK' ? -1.4 : -0.55;

        // Right: Honzík dead vs maze neck probe
        dungeonHonzik.root.rotation.z = s.isHonzikDead && inCage ? Math.PI * 0.46 : 0;
        dungeonHonzik.neck.rotation.x = isMaze ? 0.52 + Math.sin(elapsed * 3) * 0.14 : 0.05;

        const halfW = Math.floor(w / 2);

        // Left Split: Pavlík
        camLeft.aspect = Math.max(1, halfW) / h;
        camLeft.updateProjectionMatrix();
        camLeft.position.set(-3.2, 2.1, 5.2);
        camLeft.lookAt(-3.2, 1.0, 0);
        renderer.setViewport(0, 0, halfW, h);
        renderer.setScissor(0, 0, halfW, h);
        renderer.render(scene, camLeft);

        // Right Split: Honzík
        camRight.aspect = Math.max(1, w - halfW) / h;
        camRight.updateProjectionMatrix();
        camRight.position.set(3.2, 2.3, 6.0);
        camRight.lookAt(3.2, 1.1, 0);
        renderer.setViewport(halfW, 0, w - halfW, h);
        renderer.setScissor(halfW, 0, w - halfW, h);
        renderer.render(scene, camRight);
      }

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
      <div className="w-full h-full flex items-center justify-center gap-6">
        {mode === 'OSKUTER_TRAP' && <OhnivakDragonArt size="lg" />}
        {mode === 'MAPATA_CAVE' && <MapataDragonArt size="lg" />}
        {mode === 'DUNGEON_SPLIT' && <NinjaPavlikArt custom={pavlikCustom} size="lg" />}
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full" />;
};
