import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  RotateCw,
  Sun,
  Upload,
} from 'lucide-react';
import {
  buildFashionProductMesh,
  createFabricMaps,
  detectSoftwareWebGL,
  loadNormalizedGltf,
} from '../three/fashionModels';
import type { GarmentSilhouette } from '../types/store';

interface Product3DViewerProps {
  silhouette: GarmentSilhouette;
  colorHex: string;
  accentHex: string;
  productName: string;
  model3dUrl?: string;
  fallbackImage: string;
}

type CameraPreset = 'hero' | 'side' | 'detail';
type LightingPreset = 'atelier' | 'evening';

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

export const Product3DViewer: React.FC<Product3DViewerProps> = ({
  silhouette,
  colorHex,
  accentHex,
  productName,
  model3dUrl,
  fallbackImage,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [dockOpen, setDockOpen] = useState(true);
  const [autoSpin, setAutoSpin] = useState(true);
  const [lightingMode, setLightingMode] = useState<LightingPreset>('atelier');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('hero');
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [customGlbUrl, setCustomGlbUrl] = useState<string | undefined>(model3dUrl);
  const [glbStatus, setGlbStatus] = useState<string>('');

  // Mutable refs so scene stays alive across React prop/state updates
  const sceneRefs = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    controls: OrbitControls;
    modelGroup: THREE.Group | null;
    maps: { weaveBump: THREE.CanvasTexture; dialTexture: THREE.CanvasTexture };
    keyLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    plinthMat: THREE.MeshStandardMaterial;
    isSoftwareGl: boolean;
    requestRender: () => void;
    transitionActive: boolean;
    desiredCamPos: THREE.Vector3;
    desiredTarget: THREE.Vector3;
    autoSpinRef: boolean;
  } | null>(null);

  useEffect(() => {
    setCustomGlbUrl(model3dUrl);
  }, [model3dUrl]);

  // Initialize Three.js scene once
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
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 640);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => setWebglUnavailable(false);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf3f1ec);
    scene.fog = new THREE.FogExp2(0xf3f1ec, 0.045);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 1) / (container.clientHeight || 1),
      0.1,
      50
    );
    camera.position.set(1.9, 1.35, 2.55);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.72, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.25;
    controls.maxDistance = 4.6;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.enablePan = false;
    controls.update();

    // Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xf6f8ff, 0xd8cfc2, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.85);
    keyLight.position.set(2.8, 4.2, 3.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -2;
    keyLight.shadow.camera.right = 2;
    keyLight.shadow.camera.top = 2;
    keyLight.shadow.camera.bottom = -2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9e6ff, 0.85);
    rimLight.position.set(-2.8, 2.5, -2.5);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xfff7ea, 2.6, 2.2, 1.4);
      softbox.position.set(-1.9, 2.1, 1.8);
      softbox.lookAt(0, 0.75, 0);
      scene.add(softbox);
    }

    // Studio Travertine Plinth & Ground Contact Shadow
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0xe6e2da,
      roughness: 0.75,
      metalness: 0.04,
    });
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.14, 48), plinthMat);
    plinth.position.y = -0.07;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const goldRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.955, 0.012, 12, 64),
      new THREE.MeshPhysicalMaterial({
        color: 0xc6a76e,
        metalness: 0.9,
        roughness: 0.2,
      })
    );
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.y = -0.002;
    scene.add(goldRing);

    // Subtle soft radial contact shadow plane
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
      grad.addColorStop(0, 'rgba(15, 15, 16, 0.42)');
      grad.addColorStop(1, 'rgba(15, 15, 16, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.75),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.003;
    scene.add(shadowPlane);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const maps = createFabricMaps(maxAniso);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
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

    const stateRef = {
      scene,
      camera,
      renderer,
      controls,
      modelGroup: null as THREE.Group | null,
      maps,
      keyLight,
      hemiLight,
      plinthMat,
      isSoftwareGl,
      requestRender: () => {},
      transitionActive: false,
      desiredCamPos: new THREE.Vector3(1.9, 1.35, 2.55),
      desiredTarget: new THREE.Vector3(0, 0.72, 0),
      autoSpinRef: !isSoftwareGl,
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

        if (stateRef.transitionActive) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, stateRef.desiredCamPos.x, 7, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, stateRef.desiredCamPos.y, 7, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, stateRef.desiredCamPos.z, 7, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, stateRef.desiredTarget.x, 7, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, stateRef.desiredTarget.y, 7, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, stateRef.desiredTarget.z, 7, dt);
          if (camera.position.distanceTo(stateRef.desiredCamPos) < 0.015) {
            stateRef.transitionActive = false;
          } else {
            needsMore = true;
          }
        }

        if (stateRef.autoSpinRef && !isSoftwareGl && stateRef.modelGroup) {
          stateRef.modelGroup.rotation.y += dt * 0.42;
          needsMore = true;
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsMore)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    stateRef.requestRender = requestRender;
    sceneRefs.current = stateRef;

    controls.addEventListener('start', () => {
      stateRef.transitionActive = false;
    });
    controls.addEventListener('change', requestRender);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 640;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      maps.weaveBump.dispose();
      maps.dialTexture.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      sceneRefs.current = null;
    };
  }, []);

  // Build or load 3D model when silhouette / customGlbUrl changes
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    let cancelled = false;

    const replaceModel = (nextGroup: THREE.Group) => {
      if (cancelled) return;
      if (refs.modelGroup) {
        refs.scene.remove(refs.modelGroup);
      }
      refs.modelGroup = nextGroup;
      refs.scene.add(nextGroup);
      refs.requestRender();
    };

    if (customGlbUrl) {
      setGlbStatus('Loading 3D GLB asset...');
      loadNormalizedGltf(customGlbUrl)
        .then((gltfGroup) => {
          if (cancelled) return;
          setGlbStatus('GLB 3D Asset Loaded');
          replaceModel(gltfGroup);
        })
        .catch(() => {
          if (cancelled) return;
          setGlbStatus('Using Atelier Studio 3D Model');
          const procedural = buildFashionProductMesh(
            silhouette,
            colorHex,
            accentHex,
            refs.maps,
            refs.isSoftwareGl
          );
          replaceModel(procedural);
        });
    } else {
      setGlbStatus('');
      const procedural = buildFashionProductMesh(
        silhouette,
        colorHex,
        accentHex,
        refs.maps,
        refs.isSoftwareGl
      );
      replaceModel(procedural);
    }

    return () => {
      cancelled = true;
    };
  }, [silhouette, customGlbUrl]);

  // Live swatch material update without rebuilding geometry
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs || !refs.modelGroup) return;
    refs.modelGroup.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((mat) => {
        const std = mat as THREE.MeshPhysicalMaterial;
        if (std.userData?.partType === 'primary' && std.color) {
          std.color.set(colorHex);
          if (std.sheenColor) {
            std.sheenColor.set(colorHex).lerp(new THREE.Color('#ffffff'), 0.35);
          }
        } else if (std.userData?.partType === 'accent' && std.color) {
          std.color.set(accentHex);
        }
      });
    });
    refs.requestRender();
  }, [colorHex, accentHex]);

  // Lighting preset update
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    if (lightingMode === 'evening') {
      refs.scene.background = new THREE.Color(0x161618);
      if (refs.scene.fog) refs.scene.fog.color.setHex(0x161618);
      refs.keyLight.color.setHex(0xffe1b5);
      refs.keyLight.intensity = 2.0;
      refs.hemiLight.intensity = 0.52;
      refs.plinthMat.color.setHex(0x28282b);
    } else {
      refs.scene.background = new THREE.Color(0xf3f1ec);
      if (refs.scene.fog) refs.scene.fog.color.setHex(0xf3f1ec);
      refs.keyLight.color.setHex(0xfff5e4);
      refs.keyLight.intensity = 1.85;
      refs.hemiLight.intensity = 0.75;
      refs.plinthMat.color.setHex(0xe6e2da);
    }
    refs.requestRender();
  }, [lightingMode]);

  // Auto-spin sync
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    refs.autoSpinRef = autoSpin && !refs.isSoftwareGl;
    refs.requestRender();
  }, [autoSpin]);

  const moveCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    const refs = sceneRefs.current;
    if (!refs) return;
    if (preset === 'hero') {
      _targetPos.set(1.9, 1.35, 2.55);
      _targetLook.set(0, 0.72, 0);
    } else if (preset === 'side') {
      _targetPos.set(2.75, 1.05, 0.25);
      _targetLook.set(0, 0.7, 0);
    } else {
      _targetPos.set(0.75, 1.15, 1.45);
      _targetLook.set(0, 0.85, 0);
    }
    refs.desiredCamPos.copy(_targetPos);
    refs.desiredTarget.copy(_targetLook);
    refs.transitionActive = true;
    refs.requestRender();
  };

  const handleUploadGlb = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    setCustomGlbUrl(blobUrl);
  };

  if (webglUnavailable) {
    return (
      <div className="relative w-full h-full bg-[#F4F4F2]">
        <img
          src={fallbackImage}
          alt={productName}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-4 left-4 bg-white/95 px-3 py-1.5 text-xs text-neutral-800 border border-neutral-200">
          Studio Photography Preview
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="w-full h-full" aria-label={`Interactive 3D view of ${productName}`} />

      {/* Minimal Top-Left Label */}
      <div className="absolute top-3.5 left-3.5 pointer-events-none">
        <div className="bg-white/90 border border-neutral-200 px-3 py-1.5 text-[11px] font-medium tracking-wider uppercase text-neutral-900">
          360&deg; Studio Render {glbStatus ? `· ${glbStatus}` : ''}
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (zero side-panel clutter) */}
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[660px] flex flex-col items-center z-10 pointer-events-auto">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="px-3 py-1 bg-[#111111] text-white text-[10px] font-medium uppercase tracking-widest inline-flex items-center gap-1 cursor-pointer border border-white/15"
        >
          {dockOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
          <span>{dockOpen ? 'Hide 3D Controls' : 'Show 3D Controls'}</span>
        </button>

        {dockOpen && (
          <div className="w-full bg-[#111111]/92 text-white border border-white/15 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {([
                { id: 'hero', label: '3/4 View' },
                { id: 'side', label: 'Profile' },
                { id: 'detail', label: 'Close-Up' },
              ] as const).map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => moveCameraPreset(cam.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    cameraPreset === cam.id
                      ? 'bg-[#C6A76E] text-[#0F0F10]'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoSpin((s) => !s)}
                title="Toggle 360° spin"
                className={`px-2.5 py-1 text-[11px] inline-flex items-center gap-1 border cursor-pointer ${
                  autoSpin
                    ? 'border-[#C6A76E] text-[#C6A76E]'
                    : 'border-white/20 text-neutral-300'
                }`}
              >
                <RotateCw className="w-3 h-3" />
                <span>Spin</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setLightingMode((m) => (m === 'atelier' ? 'evening' : 'atelier'))
                }
                title="Switch studio lighting"
                className="px-2.5 py-1 text-[11px] inline-flex items-center gap-1 border border-white/20 text-neutral-200 hover:border-white/50 cursor-pointer"
              >
                <Sun className="w-3 h-3" />
                <span>{lightingMode === 'atelier' ? 'Daylight' : 'Evening'}</span>
              </button>

              <button
                type="button"
                onClick={() => moveCameraPreset('hero')}
                title="Reset camera"
                className="p-1.5 border border-white/20 text-neutral-200 hover:border-white/50 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".glb,.gltf"
                onChange={handleUploadGlb}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Preview custom GLB/GLTF 3D model"
                className="px-2 py-1 text-[11px] inline-flex items-center gap-1 border border-white/20 text-neutral-200 hover:border-[#C6A76E] cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                <span>.GLB</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
