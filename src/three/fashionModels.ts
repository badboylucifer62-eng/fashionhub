import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { GarmentSilhouette } from '../types/store';

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createFabricMaps(maxAnisotropy: number): {
  weaveBump: THREE.CanvasTexture;
  dialTexture: THREE.CanvasTexture;
} {
  // Subtle procedural textile weave / grain bump map
  const weaveCanvas = document.createElement('canvas');
  weaveCanvas.width = 128;
  weaveCanvas.height = 128;
  const wCtx = weaveCanvas.getContext('2d');
  if (wCtx) {
    wCtx.fillStyle = '#808080';
    wCtx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 4) {
      for (let x = 0; x < 128; x += 4) {
        const alt = ((x + y) / 4) % 2 === 0;
        wCtx.fillStyle = alt ? '#969696' : '#6c6c6c';
        wCtx.fillRect(x, y, 3, 3);
      }
    }
  }
  const weaveBump = new THREE.CanvasTexture(weaveCanvas);
  weaveBump.wrapS = THREE.RepeatWrapping;
  weaveBump.wrapT = THREE.RepeatWrapping;
  weaveBump.repeat.set(6, 6);
  weaveBump.anisotropy = maxAnisotropy;

  // Sunlit cream watch dial texture with razor-sharp baton markers
  const dialCanvas = document.createElement('canvas');
  dialCanvas.width = 512;
  dialCanvas.height = 512;
  const dCtx = dialCanvas.getContext('2d');
  if (dCtx) {
    const cx = 256;
    const cy = 256;
    const grad = dCtx.createRadialGradient(cx, cy, 10, cx, cy, 250);
    grad.addColorStop(0, '#faf8f3');
    grad.addColorStop(1, '#e6e1d5');
    dCtx.fillStyle = grad;
    dCtx.fillRect(0, 0, 512, 512);

    dCtx.strokeStyle = '#1d1d1f';
    for (let i = 0; i < 60; i++) {
      const ang = (i / 60) * Math.PI * 2;
      const isHour = i % 5 === 0;
      const r1 = isHour ? 186 : 204;
      const r2 = 222;
      dCtx.lineWidth = isHour ? 5 : 1.8;
      dCtx.beginPath();
      dCtx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      dCtx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
      dCtx.stroke();
    }

    dCtx.fillStyle = '#111111';
    dCtx.font = '600 24px Georgia, serif';
    dCtx.textAlign = 'center';
    dCtx.fillText('FASHION HUB', cx, 168);
    dCtx.font = '500 14px sans-serif';
    dCtx.fillStyle = '#8a6c3a';
    dCtx.fillText('ATELIER AUTOMATIC', cx, 344);
  }
  const dialTexture = new THREE.CanvasTexture(dialCanvas);
  dialTexture.colorSpace = THREE.SRGBColorSpace;
  dialTexture.anisotropy = maxAnisotropy;

  return { weaveBump, dialTexture };
}

function makeFabricMaterial(
  colorHex: string,
  bumpMap: THREE.Texture,
  isSilk = false
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorHex),
    roughness: isSilk ? 0.34 : 0.78,
    metalness: 0.03,
    sheen: isSilk ? 0.9 : 0.45,
    sheenRoughness: isSilk ? 0.35 : 0.7,
    sheenColor: new THREE.Color(colorHex).lerp(new THREE.Color('#ffffff'), 0.35),
    bumpMap,
    bumpScale: isSilk ? 0.004 : 0.012,
  });
}

function makeLeatherMaterial(colorHex: string, bumpMap: THREE.Texture): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorHex),
    roughness: 0.42,
    metalness: 0.04,
    clearcoat: 0.25,
    clearcoatRoughness: 0.45,
    bumpMap,
    bumpScale: 0.008,
  });
}

function makeChampagneMetal(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c8a96e'),
    metalness: 0.92,
    roughness: 0.18,
    anisotropy: 0.75,
  });
}

function makeSteelMetal(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#d2d5da'),
    metalness: 0.94,
    roughness: 0.16,
    anisotropy: 0.8,
  });
}

function createShoeHalf(
  primaryMat: THREE.Material,
  accentMat: THREE.Material,
  soleMat: THREE.Material,
  isHeel: boolean
): THREE.Group {
  const shoe = new THREE.Group();

  // Sole base profile extruded
  const soleShape = new THREE.Shape();
  soleShape.moveTo(-0.42, -0.14);
  soleShape.quadraticCurveTo(-0.48, 0, -0.4, 0.14);
  soleShape.lineTo(0.32, 0.15);
  soleShape.quadraticCurveTo(0.52, 0, 0.32, -0.15);
  soleShape.closePath();

  const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  soleGeo.rotateX(Math.PI / 2);
  const sole = new THREE.Mesh(soleGeo, soleMat);
  sole.position.y = isHeel ? 0.14 : 0.07;
  shoe.add(sole);

  if (isHeel) {
    const heelCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.055, 0.22, 20),
      soleMat
    );
    heelCyl.position.set(-0.28, 0.11, 0);
    shoe.add(heelCyl);
  }

  // Sculpted upper vamp
  const upperGeo = new THREE.CapsuleGeometry(0.14, 0.44, 8, 16);
  upperGeo.rotateZ(Math.PI / 2);
  upperGeo.scale(1.0, 0.65, 0.95);
  const upper = new THREE.Mesh(upperGeo, primaryMat);
  upper.position.set(0.05, isHeel ? 0.2 : 0.16, 0);
  shoe.add(upper);

  // Heel collar counter
  const counterGeo = new THREE.CylinderGeometry(0.135, 0.145, 0.22, 20, 1, false, Math.PI * 0.5, Math.PI);
  const counter = new THREE.Mesh(counterGeo, primaryMat);
  counter.rotation.y = -Math.PI / 2;
  counter.position.set(-0.23, isHeel ? 0.25 : 0.2, 0);
  shoe.add(counter);

  // Penny strap / bridge accent
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.28), accentMat);
  strap.position.set(0.06, isHeel ? 0.27 : 0.24, 0);
  shoe.add(strap);

  return shoe;
}

export function buildFashionProductMesh(
  silhouette: GarmentSilhouette,
  colorHex: string,
  accentHex: string,
  maps: { weaveBump: THREE.Texture; dialTexture: THREE.Texture },
  isSoftwareGl: boolean
): THREE.Group {
  const root = new THREE.Group();
  const goldMat = makeChampagneMetal();
  const steelMat = makeSteelMetal();
  const darkBaseMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a1c,
    roughness: 0.72,
    metalness: 0.08,
  });

  const isSilk = silhouette === 'dress' || silhouette === 'saree';
  const primaryMat =
    silhouette === 'bag' || silhouette === 'shoes' || silhouette === 'heels' || silhouette === 'kids-shoes'
      ? makeLeatherMaterial(colorHex, maps.weaveBump)
      : makeFabricMaterial(colorHex, maps.weaveBump, isSilk);
  primaryMat.userData = { partType: 'primary' };

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(accentHex),
    roughness: 0.48,
    metalness: 0.12,
    bumpMap: maps.weaveBump,
    bumpScale: 0.005,
  });
  accentMat.userData = { partType: 'accent' };

  if (silhouette === 'bag') {
    // 8-part Structured Calfskin Crossbody / Daypack
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-0.56, 0);
    bodyShape.lineTo(0.56, 0);
    bodyShape.lineTo(0.52, 0.74);
    bodyShape.lineTo(-0.52, 0.74);
    bodyShape.closePath();

    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 4,
    });
    bodyGeo.translate(0, 0, -0.17);
    const bodyMesh = new THREE.Mesh(bodyGeo, primaryMat);
    bodyMesh.position.y = 0.04;
    root.add(bodyMesh);

    // Front geometric envelope flap
    const flapShape = new THREE.Shape();
    flapShape.moveTo(-0.53, 0.74);
    flapShape.lineTo(0.53, 0.74);
    flapShape.lineTo(0.49, 0.34);
    flapShape.lineTo(0, 0.2);
    flapShape.lineTo(-0.49, 0.34);
    flapShape.closePath();

    const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelSize: 0.015,
      bevelThickness: 0.015,
      bevelSegments: 3,
    });
    const flapMesh = new THREE.Mesh(flapGeo, primaryMat);
    flapMesh.position.set(0, 0.04, 0.18);
    root.add(flapMesh);

    // Arched sculpted top handle via TubeGeometry
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, 0.78, 0),
      new THREE.Vector3(-0.18, 1.04, 0),
      new THREE.Vector3(0, 1.1, 0),
      new THREE.Vector3(0.18, 1.04, 0),
      new THREE.Vector3(0.24, 0.78, 0),
    ]);
    const handleMesh = new THREE.Mesh(
      new THREE.TubeGeometry(handleCurve, 28, 0.032, 12, false),
      primaryMat
    );
    root.add(handleMesh);

    // Brushed champagne-gold clasp & side D-rings
    const claspPlate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.05), goldMat);
    claspPlate.position.set(0, 0.3, 0.23);
    root.add(claspPlate);

    const claspKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.05, 16), goldMat);
    claspKnob.rotation.x = Math.PI / 2;
    claspKnob.position.set(0, 0.3, 0.26);
    root.add(claspKnob);

    [-0.55, 0.55].forEach((x) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 12, 24), goldMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(x, 0.66, 0);
      root.add(ring);

      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.04, 12), goldMat);
      foot.position.set(x * 0.75, 0.02, 0.12);
      root.add(foot);
    });
  } else if (silhouette === 'watch') {
    // 9-part Horology Dress Watch on Sculpted Cushion Stand
    const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.08, 32), darkBaseMat);
    standBase.position.y = 0.04;
    root.add(standBase);

    const standStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.45, 16), steelMat);
    standStem.position.y = 0.28;
    root.add(standStem);

    const watchHead = new THREE.Group();
    watchHead.position.set(0, 0.78, 0);
    watchHead.rotation.x = -0.22;

    // Leather strap band
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.38, 0.06), primaryMat);
    watchHead.add(strap);

    // 316L Stainless steel bezel via LatheGeometry
    const bezelPts = [
      new THREE.Vector2(0.36, -0.07),
      new THREE.Vector2(0.42, -0.07),
      new THREE.Vector2(0.44, 0),
      new THREE.Vector2(0.41, 0.08),
      new THREE.Vector2(0.36, 0.08),
    ];
    const bezelGeo = new THREE.LatheGeometry(bezelPts, 48);
    bezelGeo.rotateX(Math.PI / 2);
    const bezel = new THREE.Mesh(bezelGeo, steelMat);
    watchHead.add(bezel);

    // Caseback
    const caseback = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.1, 40), steelMat);
    caseback.rotation.x = Math.PI / 2;
    watchHead.add(caseback);

    // Dial face
    const dialMat = new THREE.MeshStandardMaterial({
      map: maps.dialTexture,
      roughness: 0.3,
      metalness: 0.15,
    });
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.365, 48), dialMat);
    dial.position.z = 0.056;
    watchHead.add(dial);

    // Hands
    const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.2, 0.01), darkBaseMat);
    hourHand.position.set(-0.04, 0.06, 0.068);
    hourHand.rotation.z = 0.65;
    watchHead.add(hourHand);

    const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.29, 0.01), darkBaseMat);
    minHand.position.set(0.07, 0.08, 0.073);
    minHand.rotation.z = -0.82;
    watchHead.add(minHand);

    const secHand = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.31, 0.01), goldMat);
    secHand.position.set(0, -0.05, 0.078);
    secHand.rotation.z = 2.4;
    watchHead.add(secHand);

    // Sapphire glass crystal
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.04,
      metalness: 0,
      clearcoat: 1.0,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.22 : 1,
      ior: 1.54,
      thickness: 0.08,
    });
    const crystal = new THREE.Mesh(new THREE.CylinderGeometry(0.365, 0.365, 0.02, 48), crystalMat);
    crystal.rotation.x = Math.PI / 2;
    crystal.position.z = 0.082;
    crystal.renderOrder = 2;
    watchHead.add(crystal);

    // Fluted crown
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 16), goldMat);
    crown.rotation.z = Math.PI / 2;
    crown.position.set(0.45, 0, 0);
    watchHead.add(crown);

    root.add(watchHead);
  } else if (silhouette === 'shoes' || silhouette === 'heels' || silhouette === 'kids-shoes') {
    const soleColor = silhouette === 'kids-shoes' ? '#e9e7e0' : '#211915';
    const soleMat = new THREE.MeshStandardMaterial({
      color: soleColor,
      roughness: 0.62,
      metalness: 0.05,
    });
    const isHeel = silhouette === 'heels';
    const leftShoe = createShoeHalf(primaryMat, accentMat, soleMat, isHeel);
    leftShoe.position.set(-0.08, 0, -0.2);
    leftShoe.rotation.y = 0.14;
    root.add(leftShoe);

    const rightShoe = createShoeHalf(primaryMat, accentMat, soleMat, isHeel);
    rightShoe.position.set(0.08, 0, 0.2);
    rightShoe.rotation.y = -0.18;
    root.add(rightShoe);
  } else if (silhouette === 'sunglasses') {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.06, 28), darkBaseMat);
    stand.position.y = 0.03;
    root.add(stand);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.45, 16), goldMat);
    stem.position.y = 0.26;
    root.add(stem);

    const frames = new THREE.Group();
    frames.position.set(0, 0.56, 0.06);

    const lensMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(accentHex),
      roughness: 0.06,
      metalness: 0.1,
      clearcoat: 1,
      transparent: true,
      opacity: 0.72,
    });
    lensMat.userData = { partType: 'accent' };

    [-0.28, 0.28].forEach((x) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.034, 16, 36), primaryMat);
      rim.position.set(x, 0, 0);
      frames.add(rim);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.175, 32), lensMat);
      lens.position.set(x, 0, 0);
      frames.add(lens);

      const sideSign = x < 0 ? -1 : 1;
      const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.04), goldMat);
      hinge.position.set(x + sideSign * 0.2, 0.04, -0.02);
      frames.add(hinge);

      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x + sideSign * 0.21, 0.04, -0.02),
        new THREE.Vector3(x + sideSign * 0.22, 0.04, -0.45),
        new THREE.Vector3(x + sideSign * 0.21, -0.06, -0.68),
      ]);
      const arm = new THREE.Mesh(
        new THREE.TubeGeometry(armCurve, 20, 0.018, 10, false),
        primaryMat
      );
      frames.add(arm);
    });

    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 12), primaryMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.05, 0);
    frames.add(bridge);

    root.add(frames);
  } else if (silhouette === 'jeans' || silhouette === 'trousers') {
    // 6-part Tailored Trousers / Denim Form on Minimalist Base
    const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.05, 32), darkBaseMat);
    basePlate.position.y = 0.025;
    root.add(basePlate);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 12), steelMat);
    pole.position.y = 0.48;
    root.add(pole);

    // Waistband
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.14, 28), primaryMat);
    waist.scale.set(1.05, 1, 0.65);
    waist.position.y = 1.28;
    root.add(waist);

    // Hips
    const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.35, 0.28, 28), primaryMat);
    hips.scale.set(1.06, 1, 0.68);
    hips.position.y = 1.09;
    root.add(hips);

    // Left & Right legs
    [-0.16, 0.16].forEach((x) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.125, 0.94, 24), primaryMat);
      leg.position.set(x, 0.54, 0);
      leg.rotation.z = x < 0 ? -0.035 : 0.035;
      root.add(leg);
    });

    // Metallic button & belt accent
    const button = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 16), goldMat);
    button.rotation.x = Math.PI / 2;
    button.position.set(0, 1.29, 0.23);
    root.add(button);
  } else {
    // Dress, Saree, Blazer Jacket, Shirt, Tee, Kurti, Kids Apparel on Atelier Dress Form
    const standDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.05, 36), darkBaseMat);
    standDisk.position.y = 0.025;
    root.add(standDisk);

    const standRod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.68, 16), goldMat);
    standRod.position.y = 0.36;
    root.add(standRod);

    const isGown = silhouette === 'dress' || silhouette === 'saree' || silhouette === 'kurti' || silhouette === 'kids-girls';

    // Sculpted garment silhouette via LatheGeometry
    const profilePts = isGown
      ? [
          new THREE.Vector2(0.01, 0.22),
          new THREE.Vector2(0.46, 0.22),
          new THREE.Vector2(0.38, 0.52),
          new THREE.Vector2(0.24, 0.88),
          new THREE.Vector2(0.28, 1.12),
          new THREE.Vector2(0.24, 1.32),
          new THREE.Vector2(0.11, 1.4),
          new THREE.Vector2(0.01, 1.4),
        ]
      : [
          new THREE.Vector2(0.01, 0.62),
          new THREE.Vector2(0.31, 0.62),
          new THREE.Vector2(0.28, 0.88),
          new THREE.Vector2(0.33, 1.15),
          new THREE.Vector2(0.27, 1.35),
          new THREE.Vector2(0.11, 1.42),
          new THREE.Vector2(0.01, 1.42),
        ];

    const torsoGeo = new THREE.LatheGeometry(profilePts, 40);
    torsoGeo.scale(1.12, 1, 0.72);
    const torso = new THREE.Mesh(torsoGeo, primaryMat);
    root.add(torso);

    // Sleeves / Shoulder caps
    const sleeveLength = silhouette === 'tee' || silhouette === 'top' ? 0.22 : 0.44;
    [-1, 1].forEach((side) => {
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.075, sleeveLength, 18),
        primaryMat
      );
      sleeve.position.set(side * 0.37, 1.24 - sleeveLength * 0.28, 0);
      sleeve.rotation.z = side * 0.46;
      root.add(sleeve);
    });

    // Lapels / Collar / Zari Pallu Sash Accent
    if (silhouette === 'saree' || silhouette === 'dress') {
      const sash = new THREE.Mesh(
        new THREE.TorusGeometry(0.27, 0.045, 14, 36),
        accentMat
      );
      sash.rotation.x = Math.PI / 2;
      sash.scale.set(1.06, 0.74, 1);
      sash.position.y = 0.89;
      root.add(sash);

      if (silhouette === 'saree') {
        const pallu = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.96, 0.04), accentMat);
        pallu.position.set(0.12, 0.92, 0.22);
        pallu.rotation.z = -0.34;
        root.add(pallu);
      }
    } else if (silhouette === 'jacket' || silhouette === 'shirt') {
      [-1, 1].forEach((side) => {
        const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.03), accentMat);
        lapel.position.set(side * 0.09, 1.18, 0.22);
        lapel.rotation.z = side * -0.22;
        root.add(lapel);
      });
      [0.92, 1.03, 1.14].forEach((y) => {
        const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 14), goldMat);
        btn.rotation.x = Math.PI / 2;
        btn.position.set(0, y, 0.25);
        root.add(btn);
      });
    } else {
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.026, 12, 28), accentMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 1.4, 0.01);
      root.add(collar);
    }

    // Neck finial cap
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.07, 20), goldMat);
    finial.position.y = 1.46;
    root.add(finial);
  }

  // Enable shadow casting & receiving across all sub-meshes
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return root;
}

const _glBox = new THREE.Box3();
const _glCenter = new THREE.Vector3();
const _glSize = new THREE.Vector3();

export function loadNormalizedGltf(url: string): Promise<THREE.Group> {
  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        const group = gltf.scene;
        _glBox.setFromObject(group);
        _glBox.getCenter(_glCenter);
        _glBox.getSize(_glSize);
        const maxDim = Math.max(_glSize.x, _glSize.y, _glSize.z) || 1;
        const scale = 1.25 / maxDim;
        group.scale.setScalar(scale);
        group.position.set(-_glCenter.x * scale, -_glBox.min.y * scale, -_glCenter.z * scale);
        group.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        resolve(group);
      },
      undefined,
      reject
    );
  });
}
