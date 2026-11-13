import * as THREE from 'three';
import { PavlikCustomization, WeaponName } from '../../types';
import { createProceduralForestGroundTexture } from './threeUtils';

export function resolveSuitHex(color: string): number {
  switch (color?.toLowerCase()) {
    case 'žlutá':
    case 'yellow':
      return 0xeab308;
    case 'oranžová':
    case 'orange':
      return 0xf97316;
    case 'červená':
    case 'red':
      return 0xdc2626;
    case 'modrá':
    case 'blue':
      return 0x2563eb;
    case 'černá':
    case 'black':
      return 0x1e1e24;
    case 'zlatá':
    case 'gold':
      return 0xd97706;
    case 'zelená':
    case 'green':
      return 0x16a34a;
    case 'fialová':
    case 'purple':
      return 0x9333ea;
    default:
      return 0xdc2626;
  }
}

export function resolveEyeHex(color: string): number {
  switch (color?.toLowerCase()) {
    case 'modrá':
    case 'blue':
      return 0x38bdf8;
    case 'zelená':
    case 'green':
      return 0x4ade80;
    case 'žlutá':
    case 'yellow':
      return 0xfacc15;
    case 'fialová':
    case 'purple':
      return 0xc084fc;
    default:
      return 0xef4444;
  }
}

export function resolveHairHex(color: string): number {
  const c = color?.toLowerCase() || '';
  if (c.includes('hněd')) return 0x451a03;
  if (c.includes('blond')) return 0xd97706;
  if (c.includes('stříbr')) return 0xcbd5e1;
  return 0x09090b;
}

function createShinobiClothTextures(hexColor: number): {
  map: THREE.CanvasTexture | null;
  bumpMap: THREE.CanvasTexture | null;
} {
  if (typeof document === 'undefined') return { map: null, bumpMap: null };

  const base = new THREE.Color(hexColor);
  const dark = base.clone().multiplyScalar(0.68);
  const light = base.clone().lerp(new THREE.Color(0xffffff), 0.14);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 128;
  colorCanvas.height = 128;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 128;
  bumpCanvas.height = 128;
  const bCtx = bumpCanvas.getContext('2d');

  if (ctx && bCtx) {
    ctx.fillStyle = `#${base.getHexString()}`;
    ctx.fillRect(0, 0, 128, 128);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, 128, 128);

    // Fine diagonal shinobi linen weave
    for (let y = 0; y < 128; y += 4) {
      for (let x = 0; x < 128; x += 4) {
        const checker = ((x + y) / 4) % 2 === 0;
        ctx.fillStyle = checker ? `#${light.getHexString()}` : `#${dark.getHexString()}`;
        ctx.globalAlpha = 0.22;
        ctx.fillRect(x, y, 3, 2);

        bCtx.fillStyle = checker ? '#b8b8b8' : '#4a4a4a';
        bCtx.fillRect(x, y, 3, 2);
      }
    }
    ctx.globalAlpha = 1;
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  return { map, bumpMap };
}

function createDragonScaleTextures(
  baseHex: number,
  highlightHex: number,
  veinHex: number
): {
  map: THREE.CanvasTexture | null;
  bumpMap: THREE.CanvasTexture | null;
} {
  if (typeof document === 'undefined') return { map: null, bumpMap: null };

  const base = new THREE.Color(baseHex);
  const dark = base.clone().multiplyScalar(0.55);
  const hi = new THREE.Color(highlightHex);
  const vein = new THREE.Color(veinHex);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d');

  if (ctx && bCtx) {
    ctx.fillStyle = `#${base.getHexString()}`;
    ctx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = '#404040';
    bCtx.fillRect(0, 0, 256, 256);

    const rows = 10;
    const cols = 10;
    const cellW = 256 / cols;
    const cellH = 256 / rows;

    for (let r = -1; r <= rows; r++) {
      for (let c = -1; c <= cols; c++) {
        const offsetX = r % 2 === 0 ? 0 : cellW * 0.5;
        const cx = c * cellW + offsetX;
        const cy = r * cellH;

        // Diamond-rounded armored dragon scale
        const drawScalePath = (context: CanvasRenderingContext2D, inset: number) => {
          context.beginPath();
          context.moveTo(cx + cellW * 0.5, cy + inset);
          context.quadraticCurveTo(cx + cellW - inset, cy + cellH * 0.45, cx + cellW * 0.5, cy + cellH - inset);
          context.quadraticCurveTo(cx + inset, cy + cellH * 0.45, cx + cellW * 0.5, cy + inset);
          context.closePath();
        };

        drawScalePath(ctx, 1.5);
        const grad = ctx.createLinearGradient(cx, cy, cx, cy + cellH);
        grad.addColorStop(0, `#${hi.clone().lerp(base, 0.72).getHexString()}`);
        grad.addColorStop(0.55, `#${base.getHexString()}`);
        grad.addColorStop(1, `#${dark.getHexString()}`);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = `#${dark.getHexString()}`;
        ctx.stroke();

        // Subtle luminous seam between occasional scales
        if ((r + c * 3) % 7 === 0) {
          ctx.lineWidth = 1.1;
          ctx.strokeStyle = `rgba(${Math.round(vein.r * 255)}, ${Math.round(vein.g * 255)}, ${Math.round(vein.b * 255)}, 0.48)`;
          ctx.stroke();
        }

        drawScalePath(bCtx, 2);
        const bGrad = bCtx.createRadialGradient(
          cx + cellW * 0.5,
          cy + cellH * 0.42,
          2,
          cx + cellW * 0.5,
          cy + cellH * 0.5,
          cellW * 0.55
        );
        bGrad.addColorStop(0, '#f2f2f2');
        bGrad.addColorStop(0.7, '#999999');
        bGrad.addColorStop(1, '#262626');
        bCtx.fillStyle = bGrad;
        bCtx.fill();
      }
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  return { map, bumpMap };
}

/**
 * Builds all 10 distinct 3D weapons using ExtrudeGeometry, LatheGeometry, and TubeGeometry
 */
export function buildWeapon3D(weaponName: WeaponName): THREE.Group {
  const group = new THREE.Group();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4ee,
    metalness: 0.92,
    roughness: 0.18,
  });
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x27272a,
    metalness: 0.85,
    roughness: 0.36,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x5c2c0e,
    metalness: 0.05,
    roughness: 0.82,
  });
  const wrapMat = new THREE.MeshStandardMaterial({
    color: 0x121216,
    metalness: 0.04,
    roughness: 0.92,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a017,
    metalness: 0.88,
    roughness: 0.24,
  });
  const tasselMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    metalness: 0.0,
    roughness: 0.85,
  });

  if (weaponName === 'Kopí' || weaponName === 'Pika') {
    const isPike = weaponName === 'Pika';
    const shaftLen = isPike ? 2.8 : 2.15;
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.032, shaftLen, 12),
      woodMat
    );
    shaft.position.y = shaftLen * 0.38;
    shaft.castShadow = true;
    group.add(shaft);

    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.034, 0.36, 12),
      wrapMat
    );
    grip.position.y = 0.08;
    group.add(grip);

    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.034, 0.1, 12),
      isPike ? darkIronMat : brassMat
    );
    collar.position.y = shaftLen * 0.38 + shaftLen / 2 + 0.03;
    group.add(collar);

    const bladeShape = new THREE.Shape();
    const bladeLen = isPike ? 0.52 : 0.42;
    const bladeW = isPike ? 0.055 : 0.085;
    bladeShape.moveTo(0, 0);
    bladeShape.lineTo(bladeW, bladeLen * 0.26);
    bladeShape.lineTo(0, bladeLen);
    bladeShape.lineTo(-bladeW, bladeLen * 0.26);
    bladeShape.closePath();

    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    bladeGeo.center();
    const blade = new THREE.Mesh(bladeGeo, steelMat);
    blade.position.y = shaftLen * 0.38 + shaftLen / 2 + bladeLen * 0.5 + 0.06;
    blade.castShadow = true;
    group.add(blade);

    if (!isPike) {
      const tassel = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.2, 8),
        tasselMat
      );
      tassel.position.set(0.04, shaftLen * 0.38 + shaftLen / 2 - 0.04, 0);
      tassel.rotation.z = -0.3;
      group.add(tassel);
    }
    return group;
  }

  if (weaponName === 'Krátký meč' || weaponName === 'Dlouhý meč' || weaponName === 'Nůž') {
    const isLong = weaponName === 'Dlouhý meč';
    const isDagger = weaponName === 'Nůž';
    const bladeLen = isLong ? 1.38 : isDagger ? 0.48 : 0.88;
    const bladeW = isLong ? 0.055 : isDagger ? 0.048 : 0.046;
    const hiltLen = isLong ? 0.38 : isDagger ? 0.18 : 0.26;

    const hilt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.028, hiltLen, 10),
      wrapMat
    );
    hilt.position.y = 0;
    group.add(hilt);

    const pommel = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 12, 10),
      brassMat
    );
    pommel.position.y = -hiltLen / 2 - 0.02;
    group.add(pommel);

    const guard = new THREE.Mesh(
      new THREE.BoxGeometry(isLong ? 0.24 : 0.15, 0.026, 0.07),
      brassMat
    );
    guard.position.y = hiltLen / 2 + 0.015;
    guard.castShadow = true;
    group.add(guard);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-bladeW * 0.5, 0);
    bladeShape.lineTo(bladeW * 0.5, 0);
    bladeShape.lineTo(bladeW * 0.4, bladeLen * 0.82);
    bladeShape.lineTo(0, bladeLen);
    bladeShape.lineTo(-bladeW * 0.48, bladeLen * 0.84);
    bladeShape.closePath();

    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    bladeGeo.translate(0, 0, -0.007);
    const blade = new THREE.Mesh(bladeGeo, steelMat);
    blade.position.y = hiltLen / 2 + 0.025;
    blade.castShadow = true;
    group.add(blade);
    return group;
  }

  if (weaponName === 'Dlouhá sekera' || weaponName === 'Krátká sekera') {
    const isLong = weaponName === 'Dlouhá sekera';
    const haftLen = isLong ? 1.85 : 0.92;

    const haft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.034, haftLen, 12),
      woodMat
    );
    haft.position.y = haftLen * 0.35;
    haft.castShadow = true;
    group.add(haft);

    const socket = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.16, 0.08),
      darkIronMat
    );
    socket.position.y = haftLen * 0.35 + haftLen / 2 - 0.12;
    group.add(socket);

    const axeShape = new THREE.Shape();
    const scale = isLong ? 1.2 : 0.82;
    axeShape.moveTo(0, -0.06 * scale);
    axeShape.quadraticCurveTo(0.26 * scale, -0.14 * scale, 0.34 * scale, -0.24 * scale);
    axeShape.quadraticCurveTo(0.4 * scale, 0, 0.34 * scale, 0.24 * scale);
    axeShape.quadraticCurveTo(0.22 * scale, 0.12 * scale, 0, 0.06 * scale);
    axeShape.closePath();

    const axeGeo = new THREE.ExtrudeGeometry(axeShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    axeGeo.translate(0, 0, -0.012);
    const axeBlade = new THREE.Mesh(axeGeo, steelMat);
    axeBlade.position.set(0.03, socket.position.y, 0);
    axeBlade.castShadow = true;
    group.add(axeBlade);

    const backSpike = new THREE.Mesh(
      new THREE.ConeGeometry(0.035, 0.18 * scale, 8),
      darkIronMat
    );
    backSpike.rotation.z = Math.PI / 2;
    backSpike.position.set(-0.11 * scale, socket.position.y, 0);
    group.add(backSpike);
    return group;
  }

  if (weaponName === 'Kladivo') {
    const haft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.035, 1.35, 12),
      woodMat
    );
    haft.position.y = 0.48;
    haft.castShadow = true;
    group.add(haft);

    const headBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.22, 0.22),
      darkIronMat
    );
    headBlock.position.y = 1.08;
    headBlock.castShadow = true;
    group.add(headBlock);

    const strikeFace = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.08, 8),
      steelMat
    );
    strikeFace.rotation.z = Math.PI / 2;
    strikeFace.position.set(0.23, 1.08, 0);
    group.add(strikeFace);

    const rearPick = new THREE.Mesh(
      new THREE.ConeGeometry(0.07, 0.24, 6),
      steelMat
    );
    rearPick.rotation.z = Math.PI / 2;
    rearPick.position.set(-0.3, 1.08, 0);
    group.add(rearPick);
    return group;
  }

  if (weaponName === 'Kyj') {
    const profile = [
      new THREE.Vector2(0.025, -0.2),
      new THREE.Vector2(0.032, 0.15),
      new THREE.Vector2(0.065, 0.55),
      new THREE.Vector2(0.095, 0.95),
      new THREE.Vector2(0.08, 1.18),
      new THREE.Vector2(0.0, 1.24),
    ];
    const clubGeo = new THREE.LatheGeometry(profile, 10);
    const club = new THREE.Mesh(clubGeo, woodMat);
    club.castShadow = true;
    group.add(club);

    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      const y = 0.55 + (i % 4) * 0.16;
      const spike = new THREE.Mesh(
        new THREE.ConeGeometry(0.022, 0.075, 6),
        steelMat
      );
      const r = 0.075 + (y - 0.55) * 0.04;
      spike.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      spike.lookAt(Math.cos(angle) * 2, y, Math.sin(angle) * 2);
      spike.rotateX(Math.PI / 2);
      group.add(spike);
    }
    return group;
  }

  // Čep (řemdih) — Spiked Morningstar Flail
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.032, 0.72, 10),
    woodMat
  );
  handle.position.y = 0.24;
  handle.castShadow = true;
  group.add(handle);

  const chainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.6, 0),
    new THREE.Vector3(0.09, 0.72, 0.04),
    new THREE.Vector3(0.18, 0.62, 0.08),
    new THREE.Vector3(0.24, 0.42, 0.05),
  ]);
  const chainMesh = new THREE.Mesh(
    new THREE.TubeGeometry(chainCurve, 16, 0.015, 6, false),
    steelMat
  );
  group.add(chainMesh);

  const ball = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.13, 0),
    darkIronMat
  );
  ball.position.set(0.24, 0.34, 0.05);
  ball.castShadow = true;
  group.add(ball);

  const dirs = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
  for (const [dx, dy, dz] of dirs) {
    const spike = new THREE.Mesh(
      new THREE.ConeGeometry(0.026, 0.09, 6),
      steelMat
    );
    spike.position.set(0.24 + dx * 0.14, 0.34 + dy * 0.14, 0.05 + dz * 0.14);
    spike.lookAt(0.24 + dx * 2, 0.34 + dy * 2, 0.05 + dz * 2);
    spike.rotateX(Math.PI / 2);
    group.add(spike);
  }
  return group;
}

export interface NinjaPavlikRig {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  weaponMount: THREE.Group;
}

/**
 * Heroic Sculpted 3D Ninja Pavlík (Sleek shinobi cloth outfit, ZERO knight armor)
 */
export function buildNinjaPavlik3D(custom: PavlikCustomization): NinjaPavlikRig {
  const root = new THREE.Group();
  const suitColor = resolveSuitHex(custom.suitColor);
  const eyeColor = resolveEyeHex(custom.eyeColor);
  const hairColor = resolveHairHex(custom.hairColor);
  const { map: clothMap, bumpMap: clothBump } = createShinobiClothTextures(suitColor);

  const clothMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: clothMap ?? undefined,
    bumpMap: clothBump ?? undefined,
    bumpScale: 0.015,
    roughness: 0.8,
    metalness: 0.05,
  });
  if (!clothMap) {
    clothMat.color.setHex(suitColor);
  }

  const darkTrimColor = new THREE.Color(suitColor).multiplyScalar(0.35);
  const innerSuitMat = new THREE.MeshStandardMaterial({
    color: darkTrimColor,
    roughness: 0.88,
    metalness: 0.04,
  });

  const darkWrapMat = new THREE.MeshStandardMaterial({
    color: 0x111116,
    roughness: 0.9,
    metalness: 0.05,
  });
  const bandageMat = new THREE.MeshStandardMaterial({
    color: 0x202029,
    roughness: 0.85,
    metalness: 0.06,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4ee,
    roughness: 0.2,
    metalness: 0.92,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: eyeColor,
    emissive: eyeColor,
    emissiveIntensity: 2.1,
    roughness: 0.15,
  });
  const pupilMat = new THREE.MeshStandardMaterial({
    color: 0x050507,
    roughness: 0.4,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: hairColor,
    roughness: 0.68,
    metalness: 0.08,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x3b2314,
    roughness: 0.72,
    metalness: 0.08,
  });

  // Legs (pivot at hip y = 0.85, split-toe tabi soles sit flush at y = 0)
  const buildLeg = (xOffset: number) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(xOffset, 0.85, 0);

    // Sculpted Hakama-style baggy shinobi thigh tapering at knee
    const thighProfile = [
      new THREE.Vector2(0.082, -0.43),
      new THREE.Vector2(0.115, -0.26),
      new THREE.Vector2(0.125, -0.10),
      new THREE.Vector2(0.105, 0.0),
    ];
    const thigh = new THREE.Mesh(new THREE.LatheGeometry(thighProfile, 14), clothMat);
    thigh.castShadow = true;
    legGroup.add(thigh);

    // Knee fabric cuff band
    const kneeBand = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.015, 8, 16), darkWrapMat);
    kneeBand.rotation.x = Math.PI / 2;
    kneeBand.position.y = -0.42;
    legGroup.add(kneeBand);

    // Tight Kyahan cloth shin guard
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.064, 0.34, 12), darkWrapMat);
    shin.position.y = -0.58;
    shin.castShadow = true;
    legGroup.add(shin);

    // Raised crisscrossed calf wrap rings
    for (let i = 0; i < 3; i++) {
      const wrapRing = new THREE.Mesh(new THREE.TorusGeometry(0.078 - i * 0.005, 0.011, 6, 14), bandageMat);
      wrapRing.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.16 : -0.16);
      wrapRing.position.y = -0.48 - i * 0.09;
      legGroup.add(wrapRing);
    }

    // Split-Toe Tabi Boot (heel + split front toes, sole flush at -0.85)
    const bootBase = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.085, 0.19), darkWrapMat);
    bootBase.position.set(0, -0.8075, 0.01);
    bootBase.castShadow = true;
    legGroup.add(bootBase);

    const bigToe = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.055, 6, 8), darkWrapMat);
    bigToe.rotation.x = Math.PI / 2;
    bigToe.position.set(xOffset < 0 ? 0.032 : -0.032, -0.818, 0.13);
    legGroup.add(bigToe);

    const outerToes = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.055, 6, 8), darkWrapMat);
    outerToes.rotation.x = Math.PI / 2;
    outerToes.position.set(xOffset < 0 ? -0.026 : 0.026, -0.818, 0.125);
    legGroup.add(outerToes);

    const soleTrim = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.02, 0.25), bandageMat);
    soleTrim.position.set(0, -0.84, 0.045);
    legGroup.add(soleTrim);

    return legGroup;
  };

  const leftLeg = buildLeg(-0.155);
  const rightLeg = buildLeg(0.155);
  root.add(leftLeg, rightLeg);

  // Sculpted Athletic Shinobi Torso (ZERO knight armor)
  const torso = new THREE.Group();
  torso.position.y = 0.85;
  root.add(torso);

  const torsoProfile = [
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.195, 0.12),
    new THREE.Vector2(0.24, 0.34),
    new THREE.Vector2(0.295, 0.56),
    new THREE.Vector2(0.255, 0.68),
    new THREE.Vector2(0.12, 0.72),
  ];
  const tunic = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 16), clothMat);
  tunic.scale.set(1.06, 1, 0.78);
  tunic.castShadow = true;
  torso.add(tunic);

  // Under-tunic V-collar lapels & neck cowl
  const neckCowl = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.165, 0.16, 14), innerSuitMat);
  neckCowl.position.set(0, 0.71, 0.01);
  torso.add(neckCowl);

  for (const side of [-1, 1]) {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.28, 0.045), darkWrapMat);
    lapel.position.set(side * 0.07, 0.56, 0.2);
    lapel.rotation.z = side * -0.42;
    lapel.rotation.x = -0.18;
    torso.add(lapel);
  }

  // Crisscross Shinobi Cloth Chest Straps (front & back)
  for (const side of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.64, 0.44), darkWrapMat);
    strap.position.set(0, 0.38, 0);
    strap.rotation.z = side * 0.56;
    torso.add(strap);
  }

  // Sculpted 4-Point Forged Steel Shuriken Chest Emblem
  const starShape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const r = i % 2 === 0 ? 0.075 : 0.024;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) starShape.moveTo(px, py);
    else starShape.lineTo(px, py);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  starGeo.center();
  const clasp = new THREE.Mesh(starGeo, metalMat);
  clasp.position.set(0, 0.41, 0.225);
  torso.add(clasp);

  // Obi Waist Sash, Hip Kunai Pouch & Flowing Skirt Tassets
  const obiBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.225, 0.13, 16), darkWrapMat);
  obiBelt.scale.set(1.06, 1, 0.82);
  obiBelt.position.y = 0.07;
  torso.add(obiBelt);

  const obiKnot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), clothMat);
  obiKnot.position.set(-0.17, 0.07, 0.16);
  torso.add(obiKnot);

  // Kunai pouch on hip
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.07), leatherMat);
  pouch.position.set(0.22, 0.04, 0.06);
  pouch.rotation.z = -0.15;
  torso.add(pouch);

  // Flowing front & side cloth tails from Obi
  const tailShape = new THREE.Shape();
  tailShape.moveTo(-0.055, 0);
  tailShape.lineTo(0.055, 0);
  tailShape.lineTo(0.08, -0.34);
  tailShape.lineTo(0.01, -0.39);
  tailShape.lineTo(-0.07, -0.31);
  tailShape.closePath();
  const sashGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.018, bevelEnabled: false });

  const sashFront = new THREE.Mesh(sashGeo, clothMat);
  sashFront.position.set(-0.16, 0.06, 0.17);
  sashFront.rotation.set(-0.22, -0.18, 0.16);
  torso.add(sashFront);

  const sashSide = new THREE.Mesh(sashGeo, darkWrapMat);
  sashSide.position.set(-0.22, 0.05, 0.02);
  sashSide.rotation.set(0.05, -0.45, 0.25);
  sashSide.scale.set(0.85, 0.82, 1);
  torso.add(sashSide);

  // Back Sword Scabbard (Saya) when Sword is equipped
  if (custom.weapon === 'Krátký meč' || custom.weapon === 'Dlouhý meč') {
    const isLongSword = custom.weapon === 'Dlouhý meč';
    const scabbardLen = isLongSword ? 1.15 : 0.82;
    const scabbardGroup = new THREE.Group();
    scabbardGroup.position.set(0, 0.42, -0.23);
    scabbardGroup.rotation.z = 0.58;

    const scabbard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.024, scabbardLen, 10),
      darkWrapMat
    );
    scabbard.castShadow = true;
    scabbardGroup.add(scabbard);

    const brassTip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.018, 0.09, 10),
      new THREE.MeshStandardMaterial({ color: 0xd4a017, metalness: 0.88, roughness: 0.24 })
    );
    brassTip.position.y = -scabbardLen / 2;
    scabbardGroup.add(brassTip);

    const cordWrap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.034, 0.12, 10),
      clothMat
    );
    cordWrap.position.y = scabbardLen * 0.24;
    scabbardGroup.add(cordWrap);
    torso.add(scabbardGroup);
  }

  // Head, Sculpted Shinobi Mask, Angry Slanted Eyes & Multi-Spike Hair
  const head = new THREE.Group();
  head.position.set(0, 0.77, 0);
  torso.add(head);

  // Main hooded cranium
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.255, 20, 18), clothMat);
  hood.scale.set(0.98, 1.05, 1.04);
  hood.position.y = 0.19;
  hood.castShadow = true;
  head.add(hood);

  // Sculpted lower cloth face mask (wrapped over mouth & nose bridge)
  const maskCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.28, 16), innerSuitMat);
  maskCone.rotation.x = Math.PI * 0.48;
  maskCone.position.set(0, 0.11, 0.13);
  maskCone.scale.set(1, 0.78, 0.75);
  head.add(maskCone);

  // Dark recessed eye-slot mask opening
  const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.258, 0.258, 0.1, 18, 1, false, -0.82, 1.64), darkWrapMat);
  visor.position.set(0, 0.215, 0.015);
  head.add(visor);

  // Piercing Slanted Ninja Eyes with Dark Pupils & Brow Ridge
  for (const side of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.088, 0.212, 0.248);
    eyeGroup.rotation.y = side * 0.24;
    eyeGroup.rotation.z = side * 0.18;

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), eyeMat);
    iris.scale.set(1.55, 0.62, 0.45);
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), pupilMat);
    pupil.position.z = 0.012;
    pupil.scale.set(0.75, 1.25, 0.5);
    eyeGroup.add(pupil);

    // Brow hood fold
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.045), clothMat);
    brow.position.set(0, 0.032, 0.005);
    brow.rotation.z = side * 0.12;
    eyeGroup.add(brow);

    head.add(eyeGroup);
  }

  // Curved Metallic Hitai-Ate Forehead Plate + Rivets
  const plateGeo = new THREE.CylinderGeometry(0.268, 0.268, 0.075, 18, 1, true, -0.58, 1.16);
  const plate = new THREE.Mesh(plateGeo, metalMat);
  plate.position.set(0, 0.295, 0.01);
  head.add(plate);

  // Headband cloth strap around temples
  const bandStrap = new THREE.Mesh(new THREE.TorusGeometry(0.256, 0.022, 8, 24), darkWrapMat);
  bandStrap.rotation.x = Math.PI / 2;
  bandStrap.position.set(0, 0.295, 0.01);
  head.add(bandStrap);

  for (const sx of [-0.11, 0.11]) {
    const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), darkWrapMat);
    rivet.position.set(sx, 0.295, 0.252);
    head.add(rivet);
  }

  // Layered Multi-Spike Shinobi Hair Tuft Crown
  const spikeDefs: Array<[number, number, number, number, number, number]> = [
    [0, 0.46, -0.02, -0.35, 0, 0.34],
    [-0.12, 0.43, -0.04, -0.3, 0.45, 0.30],
    [0.12, 0.43, -0.04, -0.3, -0.45, 0.30],
    [-0.18, 0.36, -0.12, -0.65, 0.68, 0.28],
    [0.18, 0.36, -0.12, -0.65, -0.68, 0.28],
    [0, 0.39, -0.18, -0.88, 0, 0.32],
    [-0.08, 0.42, 0.08, 0.18, 0.28, 0.22],
    [0.08, 0.42, 0.08, 0.18, -0.28, 0.22],
  ];
  for (const [px, py, pz, rx, rz, h] of spikeDefs) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.082, h, 7), hairMat);
    spike.position.set(px, py, pz);
    spike.rotation.set(rx, 0, rz);
    spike.castShadow = true;
    head.add(spike);
  }

  // Twin Flowing Dynamic Headband Ribbons
  for (const [offsetY, tiltY, len] of [
    [0.29, 0.24, 0.56],
    [0.25, -0.16, 0.44],
  ]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.04, offsetY, -0.23),
      new THREE.Vector3(0.12 + tiltY * 0.2, offsetY - 0.02, -0.42),
      new THREE.Vector3(0.18 + tiltY * 0.4, offsetY - 0.10, -0.23 - len),
    ]);
    const ribbon = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 12, 0.026, 6, false),
      clothMat
    );
    ribbon.scale.set(1.2, 0.42, 1);
    head.add(ribbon);
  }

  // Arms with Sleeved Cuff, Wrapped Forearms & Articulated Hands
  const buildArm = (xOffset: number) => {
    const arm = new THREE.Group();
    arm.position.set(xOffset, 0.61, 0);

    // Cloth shoulder puff
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), clothMat);
    shoulder.scale.set(1, 0.9, 1);
    shoulder.castShadow = true;
    arm.add(shoulder);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.068, 0.28, 12), clothMat);
    upperArm.position.y = -0.14;
    upperArm.castShadow = true;
    arm.add(upperArm);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.25, 12), darkWrapMat);
    forearm.position.y = -0.39;
    forearm.castShadow = true;
    arm.add(forearm);

    for (let i = 0; i < 2; i++) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.065 - i * 0.004, 0.01, 6, 12), bandageMat);
      band.rotation.x = Math.PI / 2 + (i === 0 ? 0.18 : -0.18);
      band.position.y = -0.33 - i * 0.09;
      arm.add(band);
    }

    // Gloved shinobi hand / fist
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), darkWrapMat);
    hand.position.set(0, -0.53, 0.015);
    hand.scale.set(0.92, 1.12, 1.05);
    hand.castShadow = true;
    arm.add(hand);

    return arm;
  };

  const leftArm = buildArm(-0.35);
  const rightArm = buildArm(0.35);
  leftArm.rotation.z = 0.2;
  rightArm.rotation.z = -0.22;
  rightArm.rotation.x = -0.55;
  torso.add(leftArm, rightArm);

  // Weapon Mount in Right Hand
  const weaponMount = new THREE.Group();
  weaponMount.position.set(0, -0.54, 0.04);
  weaponMount.rotation.x = Math.PI * 0.42;
  rightArm.add(weaponMount);

  const weaponMesh = buildWeapon3D(custom.weapon);
  weaponMount.add(weaponMesh);

  return {
    root,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    weaponMount,
  };
}

export interface Dragon3DRig {
  root: THREE.Group;
  body: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  tail: THREE.Group;
}

/**
 * Heroic Sculpted 3D Dragon (Mapata / Ohnivák / Honzík)
 * Anatomically sculpted skull, jaws, swept horns, sinuous curved neck, 3-fingered wings,
 * segmented belly armor, digitigrade clawed legs grounded at y = 0, and signature tail!
 */
export function buildDragon3D(variant: 'MAPATA' | 'OHNIVAK' | 'HONZIK'): Dragon3DRig {
  const root = new THREE.Group();

  const palette = {
    MAPATA: {
      scales: 0x16161d,
      scaleHighlight: 0x525263,
      belly: 0x261046,
      wing: 0x2b0848,
      wingEdge: 0x9333ea,
      eye: 0xffffff,
      horn: 0x0f0f14,
      accent: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveInt: 0.65,
    },
    OHNIVAK: {
      scales: 0xb91c1c,
      scaleHighlight: 0xf87171,
      belly: 0x9a3412,
      wing: 0x7f1d1d,
      wingEdge: 0xf97316,
      eye: 0xfde047,
      horn: 0xf8fafc,
      accent: 0xf8fafc,
      emissive: 0xea580c,
      emissiveInt: 0.72,
    },
    HONZIK: {
      scales: 0x14532d,
      scaleHighlight: 0x4ade80,
      belly: 0x86efac,
      wing: 0x064e3b,
      wingEdge: 0x22c55e,
      eye: 0xfde047,
      horn: 0xd9f99d,
      accent: 0xbbf7d0,
      emissive: 0x15803d,
      emissiveInt: 0.32,
    },
  }[variant];

  const { map: scaleMap, bumpMap: scaleBump } = createDragonScaleTextures(
    palette.scales,
    palette.scaleHighlight,
    palette.accent
  );

  const scaleMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: scaleMap ?? undefined,
    bumpMap: scaleBump ?? undefined,
    bumpScale: 0.025,
    roughness: 0.44,
    metalness: 0.26,
  });
  if (!scaleMap) {
    scaleMat.color.setHex(palette.scales);
  }

  const bellyMat = new THREE.MeshStandardMaterial({
    color: palette.belly,
    roughness: variant === 'OHNIVAK' ? 0.38 : 0.56,
    metalness: 0.16,
    emissive: variant === 'OHNIVAK' ? 0xf97316 : variant === 'MAPATA' ? 0x581c87 : 0x000000,
    emissiveIntensity: variant === 'OHNIVAK' ? 0.55 : variant === 'MAPATA' ? 0.28 : 0,
  });

  const wingMat = new THREE.MeshStandardMaterial({
    color: palette.wing,
    roughness: 0.76,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  const hornMat = new THREE.MeshStandardMaterial({
    color: palette.horn,
    roughness: 0.24,
    metalness: 0.14,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: palette.accent,
    roughness: 0.26,
    metalness: 0.34,
    emissive: palette.emissive,
    emissiveIntensity: palette.emissiveInt,
  });

  const eyeMat = new THREE.MeshStandardMaterial({
    color: palette.eye,
    emissive: palette.eye,
    emissiveIntensity: 2.2,
    roughness: 0.12,
  });

  const pupilMat = new THREE.MeshStandardMaterial({
    color: 0x050507,
    roughness: 0.35,
  });

  const fangMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.22,
    metalness: 0.08,
  });

  const body = new THREE.Group();
  body.position.y = 1.05;
  root.add(body);

  // Sculpted Muscular Dragon Torso (Deep Chest Keel -> Muscular Waist -> Hip)
  const torsoProfile = [
    new THREE.Vector2(0.0, -0.78),
    new THREE.Vector2(0.24, -0.68),
    new THREE.Vector2(0.35, -0.35),
    new THREE.Vector2(0.32, 0.02),
    new THREE.Vector2(0.46, 0.38),
    new THREE.Vector2(0.41, 0.66),
    new THREE.Vector2(0.24, 0.80),
    new THREE.Vector2(0.0, 0.84),
  ];
  const torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 18), scaleMat);
  torsoMesh.rotation.x = Math.PI * 0.44;
  torsoMesh.scale.set(0.92, 1.0, 1.06);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  body.add(torsoMesh);

  // Segmented Armored Underbelly Scutes + Molten/Venom Chest Core
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const scute = new THREE.Mesh(
      new THREE.CylinderGeometry(0.30 + (1 - Math.abs(t - 0.3)) * 0.08, 0.28, 0.16, 12, 1, false, -0.95, 1.9),
      bellyMat
    );
    scute.rotation.x = Math.PI * 0.44;
    scute.rotation.y = Math.PI;
    scute.position.set(0, -0.16 + (1 - t) * 0.16, 0.48 - t * 0.98);
    body.add(scute);
  }

  if (variant === 'OHNIVAK') {
    const magmaCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 10),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf97316,
        emissiveIntensity: 1.85,
        roughness: 0.25,
      })
    );
    magmaCore.position.set(0, -0.02, 0.44);
    magmaCore.scale.set(0.9, 0.65, 0.8);
    body.add(magmaCore);
  } else if (variant === 'MAPATA') {
    for (const sx of [-0.26, 0.26]) {
      const flankVein = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.45, 4, 8), accentMat);
      flankVein.rotation.x = Math.PI * 0.45;
      flankVein.position.set(sx, 0.08, 0.12);
      body.add(flankVein);
    }
  }

  // Swept Blade-Like Dorsal Spine Fins along Back
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(0.09, 0.02);
  finShape.lineTo(-0.08, 0.32);
  finShape.lineTo(-0.12, 0.04);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 1,
  });
  finGeo.translate(0, 0, -0.018);

  const spineMat = variant === 'OHNIVAK' ? hornMat : accentMat;
  for (let i = 0; i < 6; i++) {
    const s = 1 - i * 0.08;
    const fin = new THREE.Mesh(finGeo, spineMat);
    fin.rotation.y = Math.PI / 2;
    fin.position.set(0, 0.38 - i * 0.055, 0.42 - i * 0.21);
    fin.scale.set(s, s, 1);
    fin.castShadow = true;
    body.add(fin);
  }

  // Digitigrade Muscular Legs + 3-Toed Taloned Feet Grounded Flush at world y = 0 (body-local -1.05)
  const buildDragonLeg = (lx: number, lz: number, isFront: boolean) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(lx, -0.06, lz);

    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(isFront ? 0.145 : 0.17, isFront ? 0.34 : 0.38, 8, 12),
      scaleMat
    );
    thigh.position.set(0, -0.22, -0.04);
    thigh.rotation.x = isFront ? 0.22 : -0.28;
    thigh.castShadow = true;
    legGroup.add(thigh);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.088, 0.54, 10),
      scaleMat
    );
    shin.position.set(0, -0.66, 0.02);
    shin.rotation.x = isFront ? -0.14 : 0.16;
    shin.castShadow = true;
    legGroup.add(shin);

    // Armored Ankle Plate
    const footPad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.145, 0.10, 10),
      scaleMat
    );
    footPad.position.set(0, -0.94, 0.06);
    footPad.castShadow = true;
    legGroup.add(footPad);

    // 3 Spread Dragon Toes + Sharp Curved Claws resting flush at body-local y = -0.99 (world 0.0)
    const clawMat = variant === 'MAPATA' ? hornMat : fangMat;
    for (const angle of [-0.36, 0, 0.36]) {
      const toeGroup = new THREE.Group();
      toeGroup.position.set(Math.sin(angle) * 0.09, -0.94, 0.12 + Math.cos(angle) * 0.05);
      toeGroup.rotation.y = angle;

      const toe = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.09, 6, 8), scaleMat);
      toe.rotation.x = Math.PI / 2;
      toeGroup.add(toe);

      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.14, 7), clawMat);
      claw.rotation.x = Math.PI * 0.56;
      claw.position.set(0, -0.01, 0.11);
      claw.castShadow = true;
      toeGroup.add(claw);

      legGroup.add(toeGroup);
    }

    return legGroup;
  };

  body.add(
    buildDragonLeg(-0.41, 0.38, true),
    buildDragonLeg(0.41, 0.38, true),
    buildDragonLeg(-0.44, -0.44, false),
    buildDragonLeg(0.44, -0.44, false)
  );

  // Sinuous Multi-Curve Neck (Honzík has longest serpentine neck!)
  const neckLenScale = variant === 'HONZIK' ? 1.55 : 1.0;
  const neck = new THREE.Group();
  neck.position.set(0, 0.24, 0.62);
  body.add(neck);

  const neckTip = new THREE.Vector3(0, 0.82 * neckLenScale, 0.56 * (variant === 'HONZIK' ? 1.15 : 1.0));
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.04, -0.06),
    new THREE.Vector3(0, 0.28 * neckLenScale, 0.26),
    new THREE.Vector3(0, 0.58 * neckLenScale, 0.22),
    neckTip,
  ]);
  const neckMesh = new THREE.Mesh(
    new THREE.TubeGeometry(neckCurve, 20, 0.20, 12, false),
    scaleMat
  );
  neckMesh.scale.set(0.95, 1, 1.05);
  neckMesh.castShadow = true;
  neck.add(neckMesh);

  // Underside throat belly scutes & dorsal neck crest spikes
  const neckSegCount = variant === 'HONZIK' ? 8 : 5;
  for (let i = 1; i <= neckSegCount; i++) {
    const u = i / (neckSegCount + 1);
    const pt = neckCurve.getPoint(u);
    const tangent = neckCurve.getTangent(u);

    const throatRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.175 - u * 0.035, 0.032, 6, 12, Math.PI),
      bellyMat
    );
    throatRing.position.copy(pt);
    throatRing.lookAt(pt.clone().add(tangent));
    throatRing.rotateZ(Math.PI);
    neck.add(throatRing);

    const neckFin = new THREE.Mesh(finGeo, spineMat);
    neckFin.position.set(pt.x, pt.y + 0.14, pt.z - 0.13);
    neckFin.rotation.y = Math.PI / 2;
    neckFin.rotation.z = -0.35;
    neckFin.scale.setScalar(0.68 - u * 0.18);
    neck.add(neckFin);
  }

  // Sculpted Faceted Dragon Head, Articulated Jaw, Fangs & Swept Horns
  const head = new THREE.Group();
  head.position.copy(neckTip);
  neck.add(head);

  // Sculpted Upper Cranium & Snout Extrusion
  const skullSideShape = new THREE.Shape();
  skullSideShape.moveTo(-0.22, -0.05);
  skullSideShape.lineTo(0.46, -0.06);
  skullSideShape.lineTo(0.54, 0.02);
  skullSideShape.lineTo(0.36, 0.13);
  skullSideShape.lineTo(0.10, 0.22);
  skullSideShape.lineTo(-0.20, 0.21);
  skullSideShape.lineTo(-0.28, 0.06);
  skullSideShape.closePath();

  const skullGeo = new THREE.ExtrudeGeometry(skullSideShape, {
    depth: 0.30,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  skullGeo.translate(0, 0, -0.15);
  skullGeo.rotateY(-Math.PI / 2);
  const skull = new THREE.Mesh(skullGeo, scaleMat);
  skull.castShadow = true;
  head.add(skull);

  // Snout Bridge Crest
  const snoutRidge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.42), scaleMat);
  snoutRidge.position.set(0, 0.11, 0.26);
  snoutRidge.rotation.x = 0.22;
  head.add(snoutRidge);

  // Articulated Lower Jaw + Fangs
  const jawShape = new THREE.Shape();
  jawShape.moveTo(-0.14, -0.13);
  jawShape.lineTo(0.44, -0.11);
  jawShape.lineTo(0.47, -0.06);
  jawShape.lineTo(-0.12, -0.06);
  jawShape.closePath();
  const jawGeo = new THREE.ExtrudeGeometry(jawShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  jawGeo.translate(0, 0, -0.11);
  jawGeo.rotateY(-Math.PI / 2);
  const lowerJaw = new THREE.Mesh(jawGeo, bellyMat);
  lowerJaw.rotation.x = 0.14;
  lowerJaw.castShadow = true;
  head.add(lowerJaw);

  for (const sx of [-0.08, 0.08]) {
    const upperFang = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.11, 6), fangMat);
    upperFang.position.set(sx, -0.09, 0.41);
    upperFang.rotation.x = Math.PI;
    head.add(upperFang);

    const sideTooth = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.075, 5), fangMat);
    sideTooth.position.set(sx * 1.15, -0.08, 0.28);
    sideTooth.rotation.x = Math.PI;
    head.add(sideTooth);
  }

  // Swept Curved Crown Horns + Cheek Spikes + Fierce Brow-Shielded Slit Eyes
  for (const side of [-1, 1]) {
    // Primary curved horn
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.11, 0.19, -0.12),
      new THREE.Vector3(side * 0.22, 0.34, -0.34),
      new THREE.Vector3(side * 0.30, 0.48, -0.62),
    ]);
    const mainHorn = new THREE.Mesh(
      new THREE.TubeGeometry(hornCurve, 12, 0.042, 8, false),
      hornMat
    );
    mainHorn.castShadow = true;
    head.add(mainHorn);

    const hornTip = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.18, 8), hornMat);
    hornTip.position.set(side * 0.32, 0.52, -0.68);
    hornTip.rotation.set(-0.95, 0, side * -0.25);
    head.add(hornTip);

    // Secondary Cheek / Jaw Spike
    const cheekSpike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.24, 7), hornMat);
    cheekSpike.position.set(side * 0.19, -0.02, -0.18);
    cheekSpike.rotation.set(-Math.PI * 0.42, 0, side * -0.38);
    head.add(cheekSpike);

    // Armored Brow Plate over Eye
    const browRidge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.055, 0.24), scaleMat);
    browRidge.position.set(side * 0.16, 0.145, 0.14);
    browRidge.rotation.set(0.18, side * 0.16, side * -0.22);
    head.add(browRidge);

    // Luminous Dragon Eye + Vertical Reptilian Slit Pupil
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.175, 0.085, 0.16);
    eyeGroup.rotation.y = side * 0.38;

    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), eyeMat);
    eyeball.scale.set(0.65, 0.85, 1.15);
    eyeGroup.add(eyeball);

    const slit = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), pupilMat);
    slit.position.x = side * 0.022;
    slit.scale.set(0.55, 1.35, 0.38);
    eyeGroup.add(slit);

    head.add(eyeGroup);

    // Flared Nostril Glow (Heat/Venom tint)
    const nostril = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 6, 6),
      variant === 'OHNIVAK' ? eyeMat : pupilMat
    );
    nostril.position.set(side * 0.065, 0.055, 0.48);
    head.add(nostril);
  }

  // Articulated 3-Fingered Scalloped Bat-Dragon Wings
  const buildWing = (side: -1 | 1) => {
    const wingGroup = new THREE.Group();
    wingGroup.position.set(side * 0.36, 0.36, 0.20);

    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.lineTo(side * 1.15, 0.68); // Elbow/thumb apex
    wingShape.lineTo(side * 2.45, 0.56); // Primary outer wingtip
    wingShape.quadraticCurveTo(side * 1.95, 0.12, side * 2.05, -0.44); // Scallop 1
    wingShape.quadraticCurveTo(side * 1.55, -0.22, side * 1.38, -0.68); // Scallop 2
    wingShape.quadraticCurveTo(side * 0.92, -0.34, side * 0.72, -0.66); // Scallop 3
    wingShape.quadraticCurveTo(side * 0.32, -0.35, 0, -0.45);
    wingShape.closePath();

    const wingGeo = new THREE.ShapeGeometry(wingShape);
    wingGeo.rotateX(-Math.PI * 0.14);
    const membrane = new THREE.Mesh(wingGeo, wingMat);
    membrane.castShadow = true;
    wingGroup.add(membrane);

    // Wing bone structure: inner arm + leading edge + 3 radiating finger spars + climbing claw
    const addSpar = (p1: THREE.Vector3, p2: THREE.Vector3, r1: number, r2: number) => {
      const dist = p1.distanceTo(p2);
      const spar = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, dist, 8), scaleMat);
      spar.position.copy(p1).add(p2).multiplyScalar(0.5);
      spar.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        p2.clone().sub(p1).normalize()
      );
      spar.castShadow = true;
      wingGroup.add(spar);
    };

    const shoulderPt = new THREE.Vector3(0, 0, 0);
    const apexPt = new THREE.Vector3(side * 1.15, 0.61, 0.28);
    const tip1Pt = new THREE.Vector3(side * 2.45, 0.50, 0.24);
    const tip2Pt = new THREE.Vector3(side * 2.05, -0.39, -0.18);
    const tip3Pt = new THREE.Vector3(side * 1.38, -0.61, -0.28);

    addSpar(shoulderPt, apexPt, 0.055, 0.042);
    addSpar(apexPt, tip1Pt, 0.040, 0.018);
    addSpar(apexPt, tip2Pt, 0.032, 0.016);
    addSpar(apexPt, tip3Pt, 0.028, 0.015);

    const wingClaw = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.18, 7), hornMat);
    wingClaw.position.copy(apexPt).add(new THREE.Vector3(0, 0.07, 0.08));
    wingClaw.rotation.x = 0.6;
    wingGroup.add(wingClaw);

    return wingGroup;
  };

  const leftWing = buildWing(-1);
  const rightWing = buildWing(1);
  body.add(leftWing, rightWing);

  // Signature Multi-Segment Tail (Mapata Scorpion Stinger / Ohnivák Oak Leaf / Honzík Serpent Fin)
  const tail = new THREE.Group();
  tail.position.set(0, -0.10, -0.70);
  body.add(tail);

  const tailCurve =
    variant === 'MAPATA'
      ? new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, -0.12, -0.58),
          new THREE.Vector3(0, 0.24, -1.08),
          new THREE.Vector3(0, 0.78, -1.16),
          new THREE.Vector3(0, 1.05, -0.82),
        ])
      : new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, -0.16, -0.60),
          new THREE.Vector3(0.08, -0.02, -1.12),
          new THREE.Vector3(0, 0.34, -1.48),
        ]);

  // Tapered segmented tail rings along curve
  const segCount = 12;
  for (let i = 0; i < segCount; i++) {
    const u0 = i / segCount;
    const u1 = (i + 1) / segCount;
    const p0 = tailCurve.getPoint(u0);
    const p1 = tailCurve.getPoint(u1);
    const r0 = 0.145 * (1 - u0 * 0.65);
    const r1 = 0.145 * (1 - u1 * 0.65);
    const segLen = p0.distanceTo(p1) * 1.12;

    const segMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(r1, r0, segLen, 10),
      i % 2 === 0 ? scaleMat : bellyMat
    );
    segMesh.position.copy(p0).add(p1).multiplyScalar(0.5);
    segMesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      p1.clone().sub(p0).normalize()
    );
    segMesh.castShadow = true;
    tail.add(segMesh);
  }

  const tailTipPt = tailCurve.getPoint(1);
  if (variant === 'MAPATA') {
    // Venom Gland Bulb + Curved Wicked Scorpion Stinger (Bodec)
    const venomSac = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), accentMat);
    venomSac.position.copy(tailTipPt);
    venomSac.scale.set(0.95, 1.25, 0.95);
    tail.add(venomSac);

    const stingerCurve = new THREE.CatmullRomCurve3([
      tailTipPt.clone(),
      tailTipPt.clone().add(new THREE.Vector3(0, 0.16, 0.14)),
      tailTipPt.clone().add(new THREE.Vector3(0, 0.08, 0.36)),
    ]);
    const stingerShaft = new THREE.Mesh(
      new THREE.TubeGeometry(stingerCurve, 10, 0.042, 8, false),
      accentMat
    );
    tail.add(stingerShaft);

    const stingerNeedle = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.22, 8), fangMat);
    stingerNeedle.position.copy(tailTipPt).add(new THREE.Vector3(0, 0.05, 0.42));
    stingerNeedle.rotation.x = Math.PI * 0.62;
    tail.add(stingerNeedle);
  } else if (variant === 'OHNIVAK') {
    // True Lobed Oak Leaf Tail Fin (Dubový list)
    const oakShape = new THREE.Shape();
    oakShape.moveTo(0, 0);
    oakShape.quadraticCurveTo(0.14, 0.06, 0.11, 0.16);
    oakShape.quadraticCurveTo(0.22, 0.22, 0.13, 0.32);
    oakShape.quadraticCurveTo(0.20, 0.40, 0.08, 0.48);
    oakShape.quadraticCurveTo(0.0, 0.56, 0, 0.56);
    oakShape.quadraticCurveTo(-0.08, 0.48, -0.20, 0.40);
    oakShape.quadraticCurveTo(-0.13, 0.32, -0.22, 0.22);
    oakShape.quadraticCurveTo(-0.11, 0.16, -0.14, 0.06);
    oakShape.closePath();

    const oakGeo = new THREE.ExtrudeGeometry(oakShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    oakGeo.translate(0, 0, -0.015);
    const oakLeaf = new THREE.Mesh(oakGeo, accentMat);
    oakLeaf.position.copy(tailTipPt);
    oakLeaf.rotation.x = -Math.PI * 0.42;
    oakLeaf.castShadow = true;
    tail.add(oakLeaf);
  } else {
    // Honzík Leaf-Crested Serpent Tail Fin
    const serpentFin = new THREE.Mesh(finGeo, accentMat);
    serpentFin.position.copy(tailTipPt);
    serpentFin.rotation.set(-0.4, Math.PI / 2, 0);
    serpentFin.scale.set(1.4, 1.3, 1.2);
    tail.add(serpentFin);
  }

  return { root, body, neck, head, leftWing, rightWing, tail };
}

export interface Charosa3DRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  tailGroup: THREE.Group;
  legs: THREE.Mesh[];
}

/**
 * Composite 9-part 3D Charosa Boss (Demonic Cheetah-Beast with Scorpion Tail)
 */
export function buildCharosa3D(): Charosa3DRig {
  const root = new THREE.Group();

  const furMat = new THREE.MeshStandardMaterial({
    color: 0x2a0f12,
    roughness: 0.78,
    metalness: 0.12,
  });
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    roughness: 0.32,
    metalness: 0.15,
  });
  const venomMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x9333ea,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.0,
  });

  const body = new THREE.Group();
  body.position.y = 0.88;
  root.add(body);

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.32, 0.95, 8, 12),
    furMat
  );
  torso.rotation.x = Math.PI * 0.48;
  torso.castShadow = true;
  body.add(torso);

  const head = new THREE.Group();
  head.position.set(0, 0.24, 0.65);
  body.add(head);

  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.42), furMat);
  skull.castShadow = true;
  head.add(skull);

  for (const sx of [-0.1, 0.1]) {
    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.18, 6), boneMat);
    fang.position.set(sx, -0.14, 0.18);
    fang.rotation.x = Math.PI;
    head.add(fang);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeMat);
    eye.position.set(sx * 1.15, 0.05, 0.2);
    head.add(eye);
  }

  const legs: THREE.Mesh[] = [];
  for (const [lx, lz] of [
    [-0.26, 0.4],
    [0.26, 0.4],
    [-0.26, -0.42],
    [0.26, -0.42],
  ]) {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.055, 0.88, 8),
      furMat
    );
    leg.position.set(lx, -0.44, lz);
    leg.castShadow = true;
    body.add(leg);
    legs.push(leg);
  }

  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.08, -0.58);
  body.add(tailGroup);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.35, -0.45),
    new THREE.Vector3(0, 0.9, -0.22),
    new THREE.Vector3(0, 1.05, 0.25),
  ]);
  const tailMesh = new THREE.Mesh(
    new THREE.TubeGeometry(tailCurve, 16, 0.065, 8, false),
    furMat
  );
  tailMesh.castShadow = true;
  tailGroup.add(tailMesh);

  const stinger = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.26, 8),
    venomMat
  );
  stinger.position.set(0, 1.0, 0.36);
  stinger.rotation.x = Math.PI * 0.65;
  tailGroup.add(stinger);

  return { root, body, head, tailGroup, legs };
}

/**
 * LatheGeometry Obsidian & Magma Dragon Egg on Carved Stone Pedestal
 */
export function buildDragonEgg3D(): THREE.Group {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x27272a,
    roughness: 0.85,
    metalness: 0.12,
  });
  const eggMat = new THREE.MeshPhysicalMaterial({
    color: 0x18181b,
    roughness: 0.28,
    metalness: 0.65,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.45,
  });
  const magmaMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xef4444,
    emissiveIntensity: 2.2,
    roughness: 0.25,
  });

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.95, 0.35, 8),
    stoneMat
  );
  base.position.y = 0.175;
  base.receiveShadow = true;
  base.castShadow = true;
  group.add(base);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.04, 10, 24),
    magmaMat
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.36;
  group.add(ring);

  const eggPoints: THREE.Vector2[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const y = t * 1.45;
    const r = Math.sin(t * Math.PI) * (0.56 - t * 0.16);
    eggPoints.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  const egg = new THREE.Mesh(new THREE.LatheGeometry(eggPoints, 24), eggMat);
  egg.position.y = 0.36;
  egg.castShadow = true;
  group.add(egg);

  // Glowing Magma Veins around Egg
  for (let i = 0; i < 3; i++) {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.42 - i * 0.06, 0.014, 8, 24),
      magmaMat
    );
    band.position.y = 0.72 + i * 0.28;
    band.rotation.x = Math.PI * 0.42 + i * 0.2;
    band.rotation.y = i * 0.7;
    group.add(band);
  }

  return group;
}

/**
 * Builds natural Dark Prapraprales Forest Perimeter using InstancedMesh + textured terrain
 */
export function buildForestArena3D(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  arenaRadius = 18
): void {
  const groundTex = createProceduralForestGroundTexture(renderer);
  const groundMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    roughness: 0.9,
    metalness: 0.04,
  });
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(arenaRadius + 16, 48),
    groundMat
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Subtle carved stone battle ring
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x3f3f46,
    roughness: 0.78,
    metalness: 0.15,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const arenaRing = new THREE.Mesh(
    new THREE.RingGeometry(4.8, 5.1, 48),
    ringMat
  );
  arenaRing.rotation.x = -Math.PI / 2;
  arenaRing.position.y = 0.02;
  arenaRing.receiveShadow = true;
  scene.add(arenaRing);

  // Instanced Ancient Gnarled Forest Trees around natural perimeter
  const treeCount = 34;
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 4.2, 8);
  trunkGeo.translate(0, 2.1, 0);
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x2d1e15,
    roughness: 0.92,
    metalness: 0.02,
  });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  trunks.castShadow = true;
  trunks.receiveShadow = true;

  const canopyGeo = new THREE.DodecahedronGeometry(1.45, 1);
  canopyGeo.translate(0, 4.3, 0);
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0x1b3320,
    roughness: 0.85,
    metalness: 0.02,
  });
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount);
  canopies.castShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < treeCount; i++) {
    const angle = (i / treeCount) * Math.PI * 2 + (i % 3) * 0.08;
    const dist = 7.6 + (i % 5) * 2.1;
    const scale = 0.85 + ((i * 37) % 30) / 100; // ±15% scale variation

    dummy.position.set(Math.cos(angle) * dist, 0, Math.sin(angle) * dist);
    dummy.rotation.set(0, angle * 1.7, ((i % 3) - 1) * 0.04);
    dummy.scale.set(scale, scale * (0.9 + (i % 4) * 0.08), scale);
    dummy.updateMatrix();

    trunks.setMatrixAt(i, dummy.matrix);
    canopies.setMatrixAt(i, dummy.matrix);

    color.setHSL(0.32 + (i % 4) * 0.02, 0.34, 0.14 + (i % 3) * 0.03);
    canopies.setColorAt(i, color);
  }
  trunks.instanceMatrix.needsUpdate = true;
  canopies.instanceMatrix.needsUpdate = true;
  if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  canopies.computeBoundingSphere();
  scene.add(trunks, canopies);

  // Instanced Perimeter Boulders
  const rockCount = 24;
  const rockGeo = new THREE.DodecahedronGeometry(0.65, 0);
  rockGeo.translate(0, 0.32, 0);
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x33353b,
    roughness: 0.82,
    metalness: 0.08,
  });
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  rocks.castShadow = true;
  rocks.receiveShadow = true;

  for (let i = 0; i < rockCount; i++) {
    const angle = (i / rockCount) * Math.PI * 2 + 0.25;
    const dist = 6.3 + (i % 4) * 1.6;
    const scale = 0.75 + ((i * 19) % 35) / 100;

    dummy.position.set(Math.cos(angle) * dist, 0, Math.sin(angle) * dist);
    dummy.rotation.set(i * 0.4, i * 1.1, 0);
    dummy.scale.set(scale * 1.2, scale * 0.8, scale);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.instanceMatrix.needsUpdate = true;
  rocks.computeBoundingSphere();
  scene.add(rocks);
}

export interface RedKnight3DRig {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
}

/**
 * Composite 10-part 3D Red Knight (Human stride legs, crimson plate armor, gold trim, shield & short sword)
 */
export function buildRedKnight3D(): RedKnight3DRig {
  const root = new THREE.Group();

  const crimsonArmor = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.28,
    metalness: 0.78,
  });
  const darkCrimson = new THREE.MeshStandardMaterial({
    color: 0x6b1010,
    roughness: 0.45,
    metalness: 0.65,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.22,
    metalness: 0.9,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4ee,
    roughness: 0.18,
    metalness: 0.92,
  });
  const visorGlow = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xef4444,
    emissiveIntensity: 1.9,
    roughness: 0.2,
  });
  const plumeMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    roughness: 0.85,
    metalness: 0.05,
  });

  // Thin tall articulated human legs (pivot at hip y = 0.95)
  const buildLeg = (xOffset: number) => {
    const leg = new THREE.Group();
    leg.position.set(xOffset, 0.95, 0);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.07, 0.48, 8),
      darkCrimson
    );
    thigh.position.y = -0.24;
    thigh.castShadow = true;
    leg.add(thigh);

    const kneeCop = new THREE.Mesh(new THREE.SphereGeometry(0.082, 8, 8), goldMat);
    kneeCop.position.set(0, -0.48, 0.03);
    leg.add(kneeCop);

    const greave = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.058, 0.42, 8),
      crimsonArmor
    );
    greave.position.y = -0.7;
    greave.castShadow = true;
    leg.add(greave);

    const sabaton = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.09, 0.24),
      steelMat
    );
    sabaton.position.set(0, -0.905, 0.05);
    sabaton.castShadow = true;
    leg.add(sabaton);

    return leg;
  };

  const leftLeg = buildLeg(-0.15);
  const rightLeg = buildLeg(0.15);
  root.add(leftLeg, rightLeg);

  const torso = new THREE.Group();
  torso.position.y = 0.95;
  root.add(torso);

  const breastplate = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.62, 0.3),
    crimsonArmor
  );
  breastplate.position.y = 0.34;
  breastplate.castShadow = true;
  torso.add(breastplate);

  const waistBelt = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.09, 0.32),
    goldMat
  );
  waistBelt.position.y = 0.07;
  torso.add(waistBelt);

  // Head & Helmet with Plume
  const head = new THREE.Group();
  head.position.set(0, 0.72, 0);
  torso.add(head);

  const helm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.19, 0.34, 10),
    darkCrimson
  );
  helm.position.y = 0.18;
  helm.castShadow = true;
  head.add(helm);

  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.055, 0.08),
    visorGlow
  );
  visor.position.set(0, 0.2, 0.16);
  head.add(visor);

  const plume = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.34, 6),
    plumeMat
  );
  plume.position.set(0, 0.42, -0.06);
  plume.rotation.x = -0.65;
  head.add(plume);

  // Massive Pauldron Arms
  const buildArm = (xOffset: number) => {
    const arm = new THREE.Group();
    arm.position.set(xOffset, 0.58, 0);

    const pauldron = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 10, 8),
      crimsonArmor
    );
    pauldron.castShadow = true;
    arm.add(pauldron);

    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.07, 0.56, 8),
      darkCrimson
    );
    upperArm.position.y = -0.3;
    upperArm.castShadow = true;
    arm.add(upperArm);
    return arm;
  };

  const leftArm = buildArm(-0.34);
  const rightArm = buildArm(0.34);

  // Shield on left arm
  const shield = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.28, 0.06, 6),
    crimsonArmor
  );
  shield.rotation.z = Math.PI / 2;
  shield.position.set(-0.1, -0.32, 0.12);
  shield.castShadow = true;
  leftArm.add(shield);

  const shieldRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.31, 0.025, 6, 12),
    goldMat
  );
  shieldRim.rotation.y = Math.PI / 2;
  shieldRim.position.set(-0.13, -0.32, 0.12);
  leftArm.add(shieldRim);

  // Forged Short Sword in right hand
  const hilt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.18, 8),
    goldMat
  );
  hilt.rotation.x = Math.PI / 2;
  hilt.position.set(0, -0.54, 0.14);
  rightArm.add(hilt);

  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.018, 0.72),
    steelMat
  );
  blade.position.set(0, -0.54, 0.56);
  blade.castShadow = true;
  rightArm.add(blade);

  torso.add(leftArm, rightArm);

  return { root, torso, head, leftArm, rightArm, leftLeg, rightLeg };
}

export interface MagmaPortal3DRig {
  root: THREE.Group;
  outerRing: THREE.Mesh;
  innerRing: THREE.Mesh;
  core: THREE.Mesh;
  sparks: THREE.Group;
  pointLight: THREE.PointLight;
}

/**
 * Swirling 3D Magma Fissure Portal with obsidian stones & orbiting embers
 */
export function buildMagmaPortal3D(scale = 1): MagmaPortal3DRig {
  const root = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.88,
    metalness: 0.12,
  });
  const magmaRingMat = new THREE.MeshStandardMaterial({
    color: 0xff4500,
    emissive: 0xff2200,
    emissiveIntensity: 2.2,
    roughness: 0.25,
  });
  const innerRingMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf97316,
    emissiveIntensity: 2.8,
    roughness: 0.2,
  });
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  });

  // Obsidian rock base arch
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32 * scale, 0),
      stoneMat
    );
    stone.position.set(
      Math.cos(ang) * 1.45 * scale,
      (1.65 + Math.sin(ang) * 1.55) * scale,
      0
    );
    stone.scale.set(1, 1.3, 0.9);
    root.add(stone);
  }

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.32 * scale, 0.16 * scale, 12, 32),
    magmaRingMat
  );
  outerRing.position.y = 1.65 * scale;
  root.add(outerRing);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.04 * scale, 0.08 * scale, 10, 28),
    innerRingMat
  );
  innerRing.position.y = 1.65 * scale;
  root.add(innerRing);

  const core = new THREE.Mesh(
    new THREE.CircleGeometry(1.0 * scale, 24),
    coreMat
  );
  core.position.y = 1.65 * scale;
  root.add(core);

  const sparks = new THREE.Group();
  sparks.position.y = 1.65 * scale;
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = (1.1 + (i % 3) * 0.35) * scale;
    const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.06 * scale, 0), sparkMat);
    sp.position.set(Math.cos(a) * r, Math.sin(a) * r, (i % 2 === 0 ? 0.15 : -0.15) * scale);
    sparks.add(sp);
  }
  root.add(sparks);

  const pointLight = new THREE.PointLight(0xff4500, 3.5 * scale, 14 * scale, 2);
  pointLight.position.set(0, 1.7 * scale, 0.6 * scale);
  root.add(pointLight);

  return { root, outerRing, innerRing, core, sparks, pointLight };
}

export interface KomenElf3DRig {
  root: THREE.Group;
  body: THREE.Group;
  tailGroup: THREE.Group;
  bearGroup: THREE.Group;
  batonArm: THREE.Group;
}

/**
 * Composite 9-part 3D Elf Komen with Santa Hat, Big Elf Ears, Wagging Tail & Plush Teddy Bear w/ Baton
 */
export function buildKomenElf3D(): KomenElf3DRig {
  const root = new THREE.Group();

  const greenTunic = new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.65 });
  const hatRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.78 });
  const whiteTrim = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 });
  const bearFur = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.92 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x3b1706, roughness: 0.48, metalness: 0.15 });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.3 });

  const body = new THREE.Group();
  root.add(body);

  // Boots
  for (const sx of [-0.14, 0.14]) {
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.22), leatherMat);
    boot.position.set(sx, 0.11, 0.02);
    boot.castShadow = true;
    body.add(boot);
  }

  // Green Elf Coat
  const torso = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 10), greenTunic);
  torso.position.y = 0.56;
  torso.castShadow = true;
  body.add(torso);

  // Head & Huge Elf Ears
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), skinMat);
  head.position.y = 1.04;
  head.castShadow = true;
  body.add(head);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 6), skinMat);
    ear.position.set(sx * 0.28, 1.06, -0.02);
    ear.rotation.z = sx * -1.15;
    body.add(ear);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), blackMat);
    eye.position.set(sx * 0.08, 1.06, 0.21);
    body.add(eye);
  }

  // Red Christmas Hat with White Pom-Pom
  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 8, 16), whiteTrim);
  hatBrim.rotation.x = Math.PI / 2;
  hatBrim.position.y = 1.22;
  body.add(hatBrim);

  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.48, 12), hatRed);
  hatCone.position.set(0, 1.44, -0.04);
  hatCone.rotation.x = -0.22;
  hatCone.castShadow = true;
  body.add(hatCone);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), whiteTrim);
  pom.position.set(0, 1.66, -0.1);
  body.add(pom);

  // Wagging Tail
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.36, -0.22);
  body.add(tailGroup);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.14, -0.24),
    new THREE.Vector3(0, 0.36, -0.32),
  ]);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.04, 6, false), tailMat);
  tailGroup.add(tailMesh);

  // Plush Teddy Bear with Leather Baton
  const bearGroup = new THREE.Group();
  bearGroup.position.set(0.38, 0.62, 0.28);
  body.add(bearGroup);

  const bearBody = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), bearFur);
  bearGroup.add(bearBody);

  const bearHead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), bearFur);
  bearHead.position.y = 0.2;
  bearGroup.add(bearHead);

  for (const sx of [-0.07, 0.07]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 6), leatherMat);
    ear.position.set(sx, 0.29, 0);
    bearGroup.add(ear);
  }

  const batonArm = new THREE.Group();
  batonArm.position.set(0.12, 0.06, 0.04);
  bearGroup.add(batonArm);

  const baton = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.42, 8), leatherMat);
  baton.position.set(0, 0.18, 0.08);
  baton.rotation.x = 0.45;
  baton.castShadow = true;
  batonArm.add(baton);

  return { root, body, tailGroup, bearGroup, batonArm };
}

export interface Cabin3DRig {
  root: THREE.Group;
  doorPivot: THREE.Group;
}

/**
 * Tilted Polorozpadla Chata (Old Wooden Forest Cabin with swingable door & glowing window)
 */
export function buildCabin3D(): Cabin3DRig {
  const root = new THREE.Group();

  const tiltGroup = new THREE.Group();
  tiltGroup.rotation.z = -0.075; // Distinct tilted silhouette!
  root.add(tiltGroup);

  const plankMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.88 });
  const glowWindowMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xd97706,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });

  // Stone foundation
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.35, 3.6), stoneMat);
  plinth.position.y = 0.175;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  tiltGroup.add(plinth);

  // Main wooden cabin body
  const walls = new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.6, 3.3), plankMat);
  walls.position.y = 1.65;
  walls.castShadow = true;
  walls.receiveShadow = true;
  tiltGroup.add(walls);

  // Pitched Gable Roof (Extruded triangle)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-2.35, 0);
  roofShape.lineTo(0, 1.55);
  roofShape.lineTo(2.35, 0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 3.7,
    bevelEnabled: false,
  });
  roofGeo.translate(0, 0, -1.85);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 2.9;
  roof.castShadow = true;
  tiltGroup.add(roof);

  // Warm Glowing Window
  const windowPane = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.08), glowWindowMat);
  windowPane.position.set(-1.05, 1.8, 1.66);
  tiltGroup.add(windowPane);

  // Doorway & Swinging Door
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.35, 0.35, 1.68);
  tiltGroup.add(doorPivot);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.9, 0.1), doorMat);
  door.position.set(0.475, 0.95, 0);
  door.castShadow = true;
  doorPivot.add(door);

  return { root, doorPivot };
}

export interface CastleOskuter3DRig {
  root: THREE.Group;
  gateGroup: THREE.Group;
  towers: THREE.Group[];
}

/**
 * Dark Gothic Castle Oskuter with 5 towers, battlements, and liftable portcullis gate
 */
export function buildCastleOskuter3D(scale = 1): CastleOskuter3DRig {
  const root = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x27272a,
    roughness: 0.88,
    metalness: 0.1,
  });
  const darkRoofMat = new THREE.MeshStandardMaterial({
    color: 0x450a0a,
    roughness: 0.65,
    metalness: 0.25,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.38,
    metalness: 0.85,
  });
  const torchGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xef4444,
    emissiveIntensity: 2.0,
  });

  // Main Fortress Curtain Wall
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.4, 1.4), stoneMat);
  leftWall.position.set(-3.6, 2.2, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.4, 1.4), stoneMat);
  rightWall.position.set(3.6, 2.2, 0);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;

  const archBridge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.3, 1.4), stoneMat);
  archBridge.position.set(0, 3.75, 0);
  archBridge.castShadow = true;

  root.add(leftWall, rightWall, archBridge);

  // Portcullis Iron Gate
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, 0);
  for (let i = -3; i <= 3; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.1, 6), ironMat);
    bar.position.set(i * 0.42, 1.55, 0);
    gateGroup.add(bar);
  }
  for (let h = 0.6; h <= 2.6; h += 0.9) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.09, 0.12), ironMat);
    cross.position.set(0, h, 0);
    gateGroup.add(cross);
  }
  root.add(gateGroup);

  // 5 Watchtowers (for arrows & gothic silhouette)
  const towerPositions: [number, number, number][] = [
    [-5.8, -0.4, 6.2],
    [-2.0, -0.6, 7.0],
    [0, -2.5, 8.6],
    [2.0, -0.6, 7.0],
    [5.8, -0.4, 6.2],
  ];

  const towers: THREE.Group[] = [];
  for (const [tx, tz, th] of towerPositions) {
    const tGroup = new THREE.Group();
    tGroup.position.set(tx, 0, tz);

    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.05, th, 10), stoneMat);
    cyl.position.y = th / 2;
    cyl.castShadow = true;
    cyl.receiveShadow = true;
    tGroup.add(cyl);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.0, 10), darkRoofMat);
    roof.position.y = th + 1.0;
    roof.castShadow = true;
    tGroup.add(roof);

    const brazier = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), torchGlowMat);
    brazier.position.set(0, th + 0.1, 0.95);
    tGroup.add(brazier);

    root.add(tGroup);
    towers.push(tGroup);
  }

  root.scale.setScalar(scale);
  return { root, gateGroup, towers };
}

/**
 * 3D Glowing Red Navigation Arrow pointing hero along path
 */
export function buildRedArrow3D(): THREE.Group {
  const group = new THREE.Group();
  const arrowMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  const shape = new THREE.Shape();
  shape.moveTo(0, 0.55);
  shape.lineTo(0.4, 0.05);
  shape.lineTo(0.16, 0.05);
  shape.lineTo(0.16, -0.45);
  shape.lineTo(-0.16, -0.45);
  shape.lineTo(-0.16, 0.05);
  shape.lineTo(-0.4, 0.05);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, arrowMat);
  mesh.rotation.x = -Math.PI * 0.35; // Tilted forward
  group.add(mesh);
  return group;
}

/**
 * 3D Thorny Šlahouny Vine Cluster
 */
export function buildShlahounyCluster3D(radius = 0.9, height = 1.3): THREE.Group {
  const group = new THREE.Group();
  const vineMat = new THREE.MeshStandardMaterial({
    color: 0x365314,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.35,
    roughness: 0.85,
  });
  const thornMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0x991b1b,
    emissiveIntensity: 0.7,
    roughness: 0.4,
  });

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * radius, 0, Math.sin(ang) * radius),
      new THREE.Vector3(Math.cos(ang) * (radius * 0.5), height * 0.55, Math.sin(ang) * (radius * 0.5)),
      new THREE.Vector3(Math.cos(ang + 0.55) * (radius * 0.3), height, Math.sin(ang + 0.55) * (radius * 0.3)),
    ]);
    const vine = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.055, 6, false), vineMat);
    vine.castShadow = true;
    group.add(vine);

    const thorn = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 5), thornMat);
    thorn.position.set(Math.cos(ang) * (radius * 0.52), height * 0.65, Math.sin(ang) * (radius * 0.52));
    group.add(thorn);
  }
  return group;
}

/**
 * 3D Arrow Projectile for Castle Oskuter Volley
 */
export function buildVolleyArrow3D(): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })
  );
  shaft.rotation.x = Math.PI / 2;
  g.add(shaft);

  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.2, 6),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 })
  );
  tip.rotation.x = Math.PI / 2;
  tip.position.z = 0.62;
  g.add(tip);

  const fletch = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.02, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.7 })
  );
  fletch.position.z = -0.45;
  g.add(fletch);
  return g;
}

