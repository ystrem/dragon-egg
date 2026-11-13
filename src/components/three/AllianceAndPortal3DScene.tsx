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
  buildMagmaPortal3D,
  buildDragonEgg3D,
  buildCastleOskuter3D,
  buildForestArena3D,
} from './proceduralActors3d';
import { HonzikDragonArt } from '../art/HonzikDragonArt';

interface AllianceAndPortal3DSceneProps {
  mode: 'MAIN_MENU_BG' | 'ALLIANCE' | 'NETHEUR_EPILOGUE';
  subPhase?: string;
  portalDist?: number;
  pavlikCustom?: PavlikCustomization;
}

const DEFAULT_PAVLIK: PavlikCustomization = {
  suitColor: 'Červená',
  eyeColor: 'Rudá',
  hairColor: 'Černé',
  weapon: 'Kopí',
};

export const AllianceAndPortal3DScene: React.FC<AllianceAndPortal3DSceneProps> = ({
  mode,
  subPhase = '',
  portalDist = 50,
  pavlikCustom = DEFAULT_PAVLIK,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({ subPhase, portalDist });
  useEffect(() => {
    stateRef.current = { subPhase, portalDist };
  }, [subPhase, portalDist]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !isWebGLAvailable()) {
      setWebglFailed(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createStudioRenderer(container, isSoftwareGl);
    if (mode === 'NETHEUR_EPILOGUE') {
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
    const isNetheur = mode === 'NETHEUR_EPILOGUE';
    const isMenu = mode === 'MAIN_MENU_BG';
    scene.background = new THREE.Color(isMenu ? 0x050506 : isNetheur ? 0x100404 : 0x0a130e);
    scene.fog = new THREE.FogExp2(isMenu ? 0x050506 : isNetheur ? 0x140505 : 0x0a130e, 0.036);

    const envTex = applyStudioEnvironment(renderer, scene);
    addStudioLightingRig(scene, isSoftwareGl, 14);

    const camMain = new THREE.PerspectiveCamera(45, 2, 0.1, 100);
    const camTop = new THREE.PerspectiveCamera(46, 3, 0.1, 100);
    const camMid = new THREE.PerspectiveCamera(46, 3, 0.1, 100);
    const camBot = new THREE.PerspectiveCamera(46, 3, 0.1, 100);

    // Menu Egg Pedestal Showcase
    const eggPedestal = isMenu ? buildDragonEgg3D() : null;
    if (eggPedestal) {
      eggPedestal.add(createContactShadowMesh(1.3));
      eggPedestal.position.set(0, 0, 0);
      eggPedestal.scale.setScalar(1.35);
      scene.add(eggPedestal);

      const pedestalLight = new THREE.PointLight(0xef4444, 3.2, 10, 2);
      pedestalLight.position.set(0, 2.2, 2.2);
      scene.add(pedestalLight);
    }

    if (!isMenu) {
      buildForestArena3D(scene, renderer, 20);
    }

    // Trio of Dragons + Pavlík
    const mapata = !isMenu ? buildDragon3D('MAPATA') : null;
    const ohnivak = !isMenu ? buildDragon3D('OHNIVAK') : null;
    const honzik = !isMenu ? buildDragon3D('HONZIK') : null;
    const pavlik = !isMenu ? buildNinjaPavlik3D(pavlikCustom) : null;
    const portal = isNetheur ? buildMagmaPortal3D(1.5) : null;
    const fortressOfNine = isNetheur ? buildCastleOskuter3D(1.35) : null;

    if (mapata && ohnivak && honzik && pavlik) {
      mapata.root.add(createContactShadowMesh(1.3));
      ohnivak.root.add(createContactShadowMesh(1.3));
      honzik.root.add(createContactShadowMesh(1.7));

      mapata.root.position.set(-2.6, mode === 'NETHEUR_EPILOGUE' ? 2.2 : 0, -1.2);
      mapata.root.rotation.y = Math.PI * 0.25;

      ohnivak.root.position.set(2.5, 0, -0.5);
      ohnivak.root.rotation.y = -Math.PI * 0.28;

      honzik.root.scale.setScalar(1.25);
      honzik.root.position.set(0, 0, 0.8);
      honzik.root.rotation.y = Math.PI * 0.05;

      if (mode === 'ALLIANCE') {
        pavlik.root.add(createContactShadowMesh(0.8));
        pavlik.root.position.set(0, 0, 2.5);
      } else {
        // Riding on Honzík's back
        pavlik.root.scale.setScalar(0.75);
        honzik.body.add(pavlik.root);
        pavlik.root.position.set(0, 0.38, -0.1);
      }

      scene.add(mapata.root, ohnivak.root, honzik.root);
      if (mode === 'ALLIANCE') scene.add(pavlik.root);
    }

    if (portal && fortressOfNine) {
      portal.root.position.set(0, 0, -6.5);
      scene.add(portal.root);

      fortressOfNine.root.position.set(0, 0, -13);
      fortressOfNine.root.visible = false;
      scene.add(fortressOfNine.root);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camMain);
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

      if (mode === 'MAIN_MENU_BG' && eggPedestal) {
        eggPedestal.rotation.y = elapsed * 0.38;
        camMain.aspect = w / h;
        camMain.updateProjectionMatrix();
        camMain.position.set(0, 2.1, 4.6);
        camMain.lookAt(0, 1.05, 0);
        renderer.render(scene, camMain);
      } else if (mode === 'ALLIANCE' && mapata && ohnivak && honzik && pavlik) {
        const roaring = s.subPhase === 'NARRATION_ANIMATION';
        [mapata, ohnivak, honzik].forEach((d, idx) => {
          d.body.position.y = 1.05 + Math.sin(elapsed * 2.5 + idx) * 0.05;
          d.neck.rotation.x = roaring ? -0.35 + Math.sin(elapsed * 4 + idx) * 0.08 : 0.08;
          d.leftWing.rotation.z = roaring ? 0.38 + Math.sin(elapsed * 5) * 0.14 : -0.1;
          d.rightWing.rotation.z = -d.leftWing.rotation.z;
        });
        pavlik.torso.position.y = 0.85 + Math.sin(elapsed * 2.4) * 0.025;

        camMain.aspect = w / h;
        camMain.updateProjectionMatrix();
        camMain.position.set(Math.sin(elapsed * 0.25) * 1.4, 2.8, 7.6);
        camMain.lookAt(0, 1.4, 0.2);
        renderer.render(scene, camMain);
      } else if (mode === 'NETHEUR_EPILOGUE' && mapata && ohnivak && honzik && portal && fortressOfNine) {
        const isPortalWalk = s.subPhase === 'SPLIT_PORTAL_WALK';
        const isNetheurView = s.subPhase === 'NETHEUR_WORLD' || s.subPhase === 'TO_BE_CONTINUED';
        portal.outerRing.rotation.z = elapsed * 1.7;
        portal.innerRing.rotation.z = -elapsed * 2.5;
        portal.root.visible = !isNetheurView;
        fortressOfNine.root.visible = isNetheurView;

        if (isPortalWalk) {
          const advance = (50 - s.portalDist) / 50; // 0..1
          const targetZ = 2.0 - advance * 6.8;
          mapata.root.position.set(0, 2.4 + Math.sin(elapsed * 4) * 0.2, targetZ);
          mapata.leftWing.rotation.z = Math.sin(elapsed * 6.5) * 0.48;
          mapata.rightWing.rotation.z = -mapata.leftWing.rotation.z;

          ohnivak.root.position.set(-2.5, 0, targetZ + 0.4);
          honzik.root.position.set(2.5, 0, targetZ + 0.6);

          const stripH = Math.floor(h / 3);

          // Top Strip: Mapata aerial
          camTop.aspect = w / Math.max(1, stripH);
          camTop.updateProjectionMatrix();
          camTop.position.set(0, 4.1, targetZ + 4.4);
          camTop.lookAt(0, 2.2, targetZ - 3.5);
          renderer.setViewport(0, stripH * 2, w, h - stripH * 2);
          renderer.setScissor(0, stripH * 2, w, h - stripH * 2);
          renderer.render(scene, camTop);

          // Middle Strip: Ohnivák
          camMid.aspect = w / Math.max(1, stripH);
          camMid.updateProjectionMatrix();
          camMid.position.set(-2.5, 1.9, targetZ + 4.2);
          camMid.lookAt(0, 1.2, targetZ - 4.0);
          renderer.setViewport(0, stripH, w, stripH);
          renderer.setScissor(0, stripH, w, stripH);
          renderer.render(scene, camMid);

          // Bottom Strip: Honzík + Pavlík
          camBot.aspect = w / Math.max(1, stripH);
          camBot.updateProjectionMatrix();
          camBot.position.set(2.5, 2.4, targetZ + 4.8);
          camBot.lookAt(0, 1.4, targetZ - 4.0);
          renderer.setViewport(0, 0, w, stripH);
          renderer.setScissor(0, 0, w, stripH);
          renderer.render(scene, camBot);
        } else {
          // Fullscreen Netheur Wasteland & Fortress of Nine
          renderer.setViewport(0, 0, w, h);
          renderer.setScissor(0, 0, w, h);
          camMain.aspect = w / h;
          camMain.updateProjectionMatrix();
          camMain.position.set(Math.sin(elapsed * 0.3) * 2.4, 4.8, 4.2);
          camMain.lookAt(0, 2.8, -13);
          renderer.render(scene, camMain);
        }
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
      <div className="w-full h-full flex items-center justify-center">
        {mode !== 'MAIN_MENU_BG' && <HonzikDragonArt size="lg" />}
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full" />;
};
