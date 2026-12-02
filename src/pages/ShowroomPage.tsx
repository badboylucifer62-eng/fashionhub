import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
} from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import {
  buildFashionProductMesh,
  createFabricMaps,
  detectSoftwareWebGL,
} from '../three/fashionModels';
import type { Department, Product } from '../types/store';

type ShowroomWing = 'overview' | 'men' | 'women' | 'kids';

interface DisplayPedestal {
  product: Product;
  wing: Department;
  position: THREE.Vector3;
}

const SHOWROOM_DISPLAYS: DisplayPedestal[] = [
  // Men's Pavilion (West Wing, x = -4.5)
  { product: PRODUCTS[4], wing: 'men', position: new THREE.Vector3(-4.8, 0, -2.2) },
  { product: PRODUCTS[5], wing: 'men', position: new THREE.Vector3(-4.2, 0, 0.2) },
  { product: PRODUCTS[6], wing: 'men', position: new THREE.Vector3(-4.8, 0, 2.5) },
  // Women's Atelier (Center Pavilion, x = 0)
  { product: PRODUCTS[8], wing: 'women', position: new THREE.Vector3(-1.3, 0, -2.5) },
  { product: PRODUCTS[10], wing: 'women', position: new THREE.Vector3(0, 0, -0.2) },
  { product: PRODUCTS[14], wing: 'women', position: new THREE.Vector3(1.3, 0, 2.2) },
  // Kids' Studio (East Wing, x = +4.5)
  { product: PRODUCTS[16], wing: 'kids', position: new THREE.Vector3(4.8, 0, -2.2) },
  { product: PRODUCTS[17], wing: 'kids', position: new THREE.Vector3(4.2, 0, 0.2) },
  { product: PRODUCTS[18], wing: 'kids', position: new THREE.Vector3(4.8, 0, 2.5) },
];

const WING_CAMERAS: Record<ShowroomWing, { pos: [number, number, number]; look: [number, number, number] }> = {
  overview: { pos: [0, 4.4, 9.2], look: [0, 1.0, 0] },
  men: { pos: [-1.4, 2.2, 3.8], look: [-4.6, 1.1, 0.2] },
  women: { pos: [0, 2.1, 4.9], look: [0, 1.1, -0.4] },
  kids: { pos: [1.4, 2.2, 3.8], look: [4.6, 1.0, 0.2] },
};

export const ShowroomPage: React.FC = () => {
  const { products, navigate, addToCart } = useStore();
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [activeWing, setActiveWing] = useState<ShowroomWing>('overview');
  const [selectedProductId, setSelectedProductId] = useState<string>(SHOWROOM_DISPLAYS[4].product.id);
  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || SHOWROOM_DISPLAYS[4].product,
    [products, selectedProductId]
  );
  const [selectedSize, setSelectedSize] = useState<string>(selectedProduct.sizes[0]);
  const [dockOpen, setDockOpen] = useState(true);
  const [autoTour, setAutoTour] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const selectedRef = useRef<Product>(selectedProduct);
  selectedRef.current = selectedProduct;

  const sceneRefs = useRef<{
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    desiredCamPos: THREE.Vector3;
    desiredTarget: THREE.Vector3;
    transitionActive: boolean;
    requestRender: () => void;
    pedestalGroups: Map<string, THREE.Group>;
    ringMeshes: Map<string, THREE.Mesh>;
  } | null>(null);

  useEffect(() => {
    setSelectedSize(
      selectedProduct.sizes[Math.min(1, selectedProduct.sizes.length - 1)] || selectedProduct.sizes[0]
    );
  }, [selectedProduct]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 1280, container.clientHeight || 720);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x141416);
    scene.fog = new THREE.FogExp2(0x141416, 0.036);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      45,
      (container.clientWidth || 1) / (container.clientHeight || 1),
      0.1,
      80
    );
    camera.position.set(...WING_CAMERAS.overview.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...WING_CAMERAS.overview.look);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.0;
    controls.maxDistance = 15;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.update();

    // Architectural Boutique Lighting
    const hemi = new THREE.HemisphereLight(0xeef2ff, 0x2c2620, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.75);
    keyLight.position.set(5, 9, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4e2ff, 0.65);
    rimLight.position.set(-6, 5, -6);
    scene.add(rimLight);

    // Architectural Limestone Floor with Subtle Grid Lines
    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 512;
    floorCanvas.height = 512;
    const fCtx = floorCanvas.getContext('2d');
    if (fCtx) {
      fCtx.fillStyle = '#222225';
      fCtx.fillRect(0, 0, 512, 512);
      fCtx.strokeStyle = 'rgba(198, 167, 110, 0.14)';
      fCtx.lineWidth = 2;
      fCtx.strokeRect(1, 1, 510, 510);
      fCtx.beginPath();
      fCtx.moveTo(256, 0);
      fCtx.lineTo(256, 512);
      fCtx.moveTo(0, 256);
      fCtx.lineTo(512, 256);
      fCtx.stroke();
    }
    const floorTex = new THREE.CanvasTexture(floorCanvas);
    floorTex.colorSpace = THREE.SRGBColorSpace;
    floorTex.wrapS = THREE.RepeatWrapping;
    floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(14, 14);
    floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.42,
        metalness: 0.12,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Champagne-gold Architectural Portal Arches Dividing Wings
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xc6a76e,
      metalness: 0.9,
      roughness: 0.2,
      anisotropy: 0.7,
    });
    const charcoalWallMat = new THREE.MeshStandardMaterial({
      color: 0x1b1b1e,
      roughness: 0.8,
      metalness: 0.08,
    });

    [-2.5, 2.5].forEach((x) => {
      [-3.5, 3.5].forEach((z) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.2, 0.18), charcoalWallMat);
        pillar.position.set(x, 2.1, z);
        pillar.castShadow = true;
        scene.add(pillar);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 7.2), goldMat);
      beam.position.set(x, 4.18, 0);
      scene.add(beam);
    });

    // Build 9 Interactive Display Plinths + Fashion 3D Models
    const maps = createFabricMaps(renderer.capabilities.getMaxAnisotropy());
    const pedestalGroups = new Map<string, THREE.Group>();
    const ringMeshes = new Map<string, THREE.Mesh>();
    const hitTargets: THREE.Mesh[] = [];

    const plinthStoneMat = new THREE.MeshStandardMaterial({
      color: 0xe8e4dc,
      roughness: 0.65,
      metalness: 0.05,
    });

    SHOWROOM_DISPLAYS.forEach((entry) => {
      const group = new THREE.Group();
      group.position.copy(entry.position);

      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.74, 0.72, 36),
        plinthStoneMat
      );
      plinth.position.y = 0.36;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      group.add(plinth);

      const trimRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.7, 0.02, 12, 48),
        goldMat.clone()
      );
      trimRing.rotation.x = Math.PI / 2;
      trimRing.position.y = 0.72;
      group.add(trimRing);
      ringMeshes.set(entry.product.id, trimRing);

      const model = buildFashionProductMesh(
        entry.product.silhouette,
        entry.product.colors[0].hex,
        entry.product.colors[0].accentHex,
        maps,
        isSoftwareGl
      );
      model.scale.setScalar(0.84);
      model.position.y = 0.73;
      group.add(model);
      pedestalGroups.set(entry.product.id, model);

      // Simplified invisible raycast collider box for smooth fast picking
      const hitMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.78, 0.78, 2.2, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.y = 1.1;
      hitMesh.layers.set(1);
      hitMesh.userData.product = entry.product;
      group.add(hitMesh);
      hitTargets.push(hitMesh);

      scene.add(group);
    });

    // Raycaster on Layer 1
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const mouse = new THREE.Vector2();

    let pointerDownPos = { x: 0, y: 0 };
    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const picked = hits[0].object.userData.product as Product | undefined;
        if (picked) {
          setSelectedProductId(picked.id);
          setActiveWing(picked.department);
          const disp = SHOWROOM_DISPLAYS.find((d) => d.product.id === picked.id);
          if (disp && sceneRefs.current) {
            sceneRefs.current.desiredTarget.set(disp.position.x, 1.25, disp.position.z);
            sceneRefs.current.desiredCamPos.set(
              disp.position.x + (disp.position.x < 0 ? 1.8 : -1.8),
              1.95,
              disp.position.z + 2.5
            );
            sceneRefs.current.transitionActive = true;
            sceneRefs.current.requestRender();
          }
        }
      }
    };

    let lastHoverCheck = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 60) return;
      lastHoverCheck = now;
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const refsObj = {
      camera,
      controls,
      desiredCamPos: new THREE.Vector3(...WING_CAMERAS.overview.pos),
      desiredTarget: new THREE.Vector3(...WING_CAMERAS.overview.look),
      transitionActive: false,
      requestRender: () => {},
      pedestalGroups,
      ringMeshes,
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        renderDirty = false;
        let needsMore = false;

        if (refsObj.transitionActive) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, refsObj.desiredCamPos.x, 6, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, refsObj.desiredCamPos.y, 6, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, refsObj.desiredCamPos.z, 6, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, refsObj.desiredTarget.x, 6, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, refsObj.desiredTarget.y, 6, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, refsObj.desiredTarget.z, 6, dt);
          if (camera.position.distanceTo(refsObj.desiredCamPos) < 0.02) {
            refsObj.transitionActive = false;
          } else {
            needsMore = true;
          }
        }

        const activeModel = pedestalGroups.get(selectedRef.current.id);
        if (activeModel && !isSoftwareGl) {
          activeModel.rotation.y += dt * 0.45;
          needsMore = true;
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsMore)) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    refsObj.requestRender = requestRender;
    sceneRefs.current = refsObj;

    controls.addEventListener('start', () => {
      refsObj.transitionActive = false;
    });
    controls.addEventListener('change', requestRender);

    const ro = new ResizeObserver(() => {
      if (!container || disposed) return;
      const w = container.clientWidth || 1280;
      const h = container.clientHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    ro.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
      floorTex.dispose();
      maps.weaveBump.dispose();
      maps.dialTexture.dispose();
      envTex.dispose();
      renderer.dispose();
      sceneRefs.current = null;
    };
  }, []);

  // Highlight active plinth ring
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    refs.ringMeshes.forEach((mesh, id) => {
      const mat = mesh.material as THREE.MeshPhysicalMaterial;
      if (id === selectedProduct.id) {
        mat.emissive.setHex(0xc6a76e);
        mat.emissiveIntensity = 0.65;
      } else {
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      }
    });
    refs.requestRender();
  }, [selectedProduct]);

  const flyToWing = (wing: ShowroomWing) => {
    setActiveWing(wing);
    const refs = sceneRefs.current;
    if (!refs) return;
    const cfg = WING_CAMERAS[wing];
    refs.desiredCamPos.set(...cfg.pos);
    refs.desiredTarget.set(...cfg.look);
    refs.transitionActive = true;
    refs.requestRender();
  };

  // Optional auto-tour stepping
  useEffect(() => {
    if (!autoTour) return;
    const wings: ShowroomWing[] = ['men', 'women', 'kids', 'overview'];
    let idx = 0;
    const timer = window.setInterval(() => {
      idx = (idx + 1) % wings.length;
      flyToWing(wings[idx]);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoTour]);

  const currentIdx = useMemo(
    () => SHOWROOM_DISPLAYS.findIndex((d) => d.product.id === selectedProduct.id),
    [selectedProduct]
  );

  const cycleDisplay = (delta: number) => {
    const nextIdx = (currentIdx + delta + SHOWROOM_DISPLAYS.length) % SHOWROOM_DISPLAYS.length;
    const disp = SHOWROOM_DISPLAYS[nextIdx];
    setSelectedProductId(disp.product.id);
    setActiveWing(disp.wing);
    const refs = sceneRefs.current;
    if (refs) {
      refs.desiredTarget.set(disp.position.x, 1.25, disp.position.z);
      refs.desiredCamPos.set(
        disp.position.x + (disp.position.x < 0 ? 1.8 : -1.8),
        1.95,
        disp.position.z + 2.5
      );
      refs.transitionActive = true;
      refs.requestRender();
    }
  };

  if (webglUnavailable) {
    return (
      <div className="bg-[#0F0F10] text-white min-h-[calc(100vh-4rem)] py-14 px-6">
        <div className="max-w-[1280px] mx-auto space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#C6A76E] mb-1">
                Virtual Atelier Showcase
              </p>
              <h1 className="font-display text-3xl font-semibold">
                Curated Wing Highlights
              </h1>
            </div>
            <button
              type="button"
              onClick={() => navigate('collections')}
              className="px-5 py-2.5 bg-[#C6A76E] text-[#0F0F10] text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Browse Full Catalog
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SHOWROOM_DISPLAYS.map((d) => {
              const live = products.find((p) => p.id === d.product.id) || d.product;
              return (
                <button
                  key={live.id}
                  type="button"
                  onClick={() => navigate('product', live.id)}
                  className="text-left border border-white/15 hover:border-[#C6A76E] bg-[#1D1D1F] overflow-hidden cursor-pointer"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-black">
                    <img
                      src={live.lookbookImage}
                      alt={live.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] uppercase tracking-wider text-[#C6A76E]">
                      {live.department} &middot; {live.category}
                    </p>
                    <p className="font-display text-xl font-semibold mt-1">{live.name}</p>
                    <p className="text-sm text-neutral-300 mt-1 tabular-nums">
                      ₹{live.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[calc(100vh-4rem)] min-h-[620px] bg-[#141416] overflow-hidden">
      {/* Isolated WebGL Canvas Mount */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Minimal Top-Left Atelier Header */}
      <div className="absolute top-5 left-5 sm:left-8 z-10 flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="px-3.5 py-2 bg-[#0F0F10]/90 text-white border border-white/15 text-xs font-medium inline-flex items-center gap-1.5 hover:border-[#C6A76E] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit Showroom</span>
        </button>
        <div className="hidden sm:block bg-[#0F0F10]/90 text-white border border-white/15 px-4 py-2">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A76E]">
            Fashion Hub 3D Atelier &middot; Click any plinth to inspect
          </p>
        </div>
      </div>

      {/* Collapsible Bottom Control & Selected Product Dock */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[960px] flex flex-col items-center z-10">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="px-4 py-1.5 bg-[#0F0F10] text-white border border-white/20 text-[11px] font-medium uppercase tracking-widest inline-flex items-center gap-1.5 cursor-pointer"
        >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          <span>{dockOpen ? 'Hide Showroom HUD' : 'Show Showroom HUD'}</span>
        </button>

        {dockOpen && (
          <div className="w-full bg-[#0F0F10]/95 text-white border border-white/15 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Selected Piece Info & Shop Now */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => cycleDisplay(-1)}
                  aria-label="Previous showroom piece"
                  className="p-2 border border-white/20 hover:border-[#C6A76E] text-white cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => cycleDisplay(1)}
                  aria-label="Next showroom piece"
                  className="p-2 border border-white/20 hover:border-[#C6A76E] text-white cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-widest text-[#C6A76E]">
                  {selectedProduct.department} &middot; {selectedProduct.category}
                </p>
                <p className="text-sm font-semibold text-white truncate">
                  {selectedProduct.name}
                </p>
                <p className="text-xs text-neutral-300 tabular-nums">
                  ₹{selectedProduct.price.toLocaleString('en-IN')} &middot; {selectedProduct.brand}
                </p>
              </div>
            </div>

            {/* Wing Navigation & Actions */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="flex items-center bg-white/5 p-1 border border-white/10">
                {([
                  { id: 'overview', label: 'Overview' },
                  { id: 'men', label: 'Men' },
                  { id: 'women', label: 'Women' },
                  { id: 'kids', label: 'Kids' },
                ] as const).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      setAutoTour(false);
                      flyToWing(w.id);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      activeWing === w.id
                        ? 'bg-[#C6A76E] text-[#0F0F10] font-semibold'
                        : 'text-neutral-300 hover:text-white'
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setAutoTour((t) => !t)}
                className={`px-3 py-2 text-xs border cursor-pointer ${
                  autoTour
                    ? 'border-[#C6A76E] text-[#C6A76E]'
                    : 'border-white/20 text-neutral-300 hover:text-white'
                }`}
              >
                {autoTour ? 'Stop Tour' : 'Auto Tour'}
              </button>

              <button
                type="button"
                onClick={() =>
                  void addToCart(selectedProduct, selectedSize, selectedProduct.colors[0].name, 1)
                }
                className="px-3.5 py-2 bg-white text-[#0F0F10] hover:bg-[#C6A76E] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add ({selectedSize})</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('product', selectedProduct.id)}
                className="px-3.5 py-2 border border-[#C6A76E] text-[#C6A76E] hover:bg-[#C6A76E] hover:text-[#0F0F10] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Shop Now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
