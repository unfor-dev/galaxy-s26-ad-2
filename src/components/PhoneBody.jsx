/**
 * Galaxy S26 ULTRA phone body — ported from srccc PhoneModel material system.
 * Uses MeshPhysicalMaterial with per-part tuning (body, frame, camRing, etc.).
 * Color change: gsap 0.8s spin + mid-spin material swap.
 */
import { useEffect, useMemo, useRef, useState, forwardRef } from 'react';
import { useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { gsap } from 'gsap';

const GLB = '/models/galaxy-s26-ultra-cobalt-violet-cp.glb';

const DISPLAY_TEXTURES = {
  'cobalt-violet': '/textures/display-cobalt-violet.jpg',
  'pink-gold':     '/textures/display-pink-gold.jpg',
  'silver-shadow': '/textures/display-silver-shadow.jpg',
};

// Samsung Galaxy S26 Ultra color palettes
const PALETTE = {
  'cobalt-violet': {
    body: '#525272', frame: '#6c6c86', camRing: '#6c6c83',
    camIsland: '#43435f', antenna: '#676793',
  },
  'pink-gold': {
    body: '#c4a08a', frame: '#d4b09a', camRing: '#b89880',
    camIsland: '#a88878', antenna: '#c4a090',
  },
  'silver-shadow': {
    body: '#8a9098', frame: '#a0a8b0', camRing: '#909aa2',
    camIsland: '#7a848c', antenna: '#98a0a8',
  },
};

// Material factories (from srccc)
const mkBody = (c) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.1, roughness: 0.7, clearcoat: 0.3, clearcoatRoughness: 0.6 });
const mkFrame = (c) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.95, roughness: 0.45 });
const mkCamRing = (c) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.85, roughness: 0.25 });
const mkCamFrame = (c) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.3, roughness: 0.65 });
const mkCamCase = (c) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.2, roughness: 0.7 });
const mkLogo = (c) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.85, roughness: 0.55 });
const mkLens = () => new THREE.MeshStandardMaterial({ color: 0x050508, metalness: 0.3, roughness: 0.2 });
const mkHole = () => new THREE.MeshStandardMaterial({ color: 0x08080A, metalness: 0.3, roughness: 0.8, side: THREE.DoubleSide });
const mkFrontGlass = () => new THREE.MeshPhysicalMaterial({ color: 0x0A0A12, metalness: 0, roughness: 0.15, transmission: 0.05 });
const mkDisplay = (tex) => new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.7, metalness: 1, roughness: 0.15 });

function buildPack(colorKey, displayTex) {
  const p = PALETTE[colorKey];
  return {
    body: mkBody(p.body), frame: mkFrame(p.frame), antenna: mkFrame(p.antenna),
    camRing: mkCamRing(p.camRing), camFrame: mkCamFrame(p.camIsland),
    camCase: mkCamCase(p.camIsland), camBody: mkCamCase(p.camIsland),
    camLens: mkLens(), logo: mkLogo(p.frame), hole: mkHole(),
    frontGlass: mkFrontGlass(), display: mkDisplay(displayTex),
  };
}

export const PhoneBody = forwardRef(function PhoneBody({ color, onLoaded, ...props }, ref) {
  const { nodes } = useGLTF(GLB, true);
  const groupRef = useRef();
  const [activeColor, setActiveColor] = useState(color);
  const prevColorRef = useRef(color);

  // Load 3 small display textures (replaces loading 3 full GLBs)
  const [violetTex, pinkTex, silverTex] = useTexture([
    DISPLAY_TEXTURES['cobalt-violet'],
    DISPLAY_TEXTURES['pink-gold'],
    DISPLAY_TEXTURES['silver-shadow'],
  ]);
  // Match glTF texture conventions (bottom-left origin, sRGB color space)
  useMemo(() => {
    [violetTex, pinkTex, silverTex].forEach(t => {
      if (!t) return;
      t.flipY = false;
      t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
    });
  }, [violetTex, pinkTex, silverTex]);

  const packs = useMemo(() => ({
    'cobalt-violet': buildPack('cobalt-violet', violetTex),
    'pink-gold':     buildPack('pink-gold',     pinkTex),
    'silver-shadow': buildPack('silver-shadow', silverTex),
  }), [violetTex, pinkTex, silverTex]);

  const pack = packs[activeColor] || packs['cobalt-violet'];

  // Center model on origin
  const center = useMemo(() => {
    const tmp = new THREE.Group();
    Object.values(nodes).forEach(n => { if (n.isMesh && n.name.startsWith('M3_')) tmp.add(n.clone()); });
    const box = new THREE.Box3().setFromObject(tmp);
    const c = box.getCenter(new THREE.Vector3());
    return [-c.x, -c.y, -c.z];
  }, [nodes]);

  useEffect(() => { onLoaded?.(); }, [onLoaded]);

  // Color change: material swap only (rotation handled by Scene.jsx for coordinated phone+pen animation)
  useEffect(() => {
    if (color === prevColorRef.current) return;
    prevColorRef.current = color;
    // Swap materials at midpoint of external animation (0.6s into 1.2s total)
    gsap.delayedCall(0.6, () => setActiveColor(color));
  }, [color]);

  // Glass cover material
  const glassMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: 0x050508, metalness: 1, roughness: 5,
    transmission: 2, thickness: 1, transparent: true, opacity: 0.78, ior: 1.5,
  }), []);

  return (
    <group ref={(el) => { groupRef.current = el; if (ref) ref.current = el; }} position={center} {...props} dispose={null}>
      {/* Display + Front Glass */}
      <mesh geometry={nodes.M3_Display_Activearea.geometry} material={pack.display} position={[0, 0, -0.003]} scale={0.01} />
      <mesh geometry={nodes.M3_Front_Bezel.geometry} material={pack.frontGlass} position={[0, 0, -0.003]} scale={0.01} />

      {/* Back Body */}
      <mesh geometry={nodes.M3_BackCover_Glass_In.geometry} material={pack.body} position={[0, 0, -0.003]} scale={0.01} />
      <mesh geometry={nodes.M3_BackCover_Glass.geometry} material={pack.body} position={[0, 0, -0.003]} scale={0.01} />
      <mesh geometry={nodes.M3_Rearcase.geometry} material={pack.body} position={[0.036, 0.011, 0]} scale={0.01} />
      <mesh geometry={nodes.M3_Rearcase_Hole.geometry} material={pack.body} position={[0.036, 0.011, 0]} scale={0.01} />

      {/* Frame + Antenna */}
      <mesh geometry={nodes.M3_Rearcase_light.geometry} material={pack.frame} position={[0.036, 0.011, 0]} scale={0.01} />
      <mesh geometry={nodes.M3_Antenna_Plastic_light.geometry} material={pack.frame} position={[0.036, 0.011, 0]} scale={0.01} />
      <mesh geometry={nodes.M3_Antenna_Plastic.geometry} material={pack.antenna} position={[0.036, 0.011, 0]} scale={0.01} />

      {/* Samsung Logo */}
      <mesh geometry={nodes.M3_Samsung_Logo.geometry} material={pack.logo} position={[0, -0.051, -0.004]} rotation={[Math.PI / 2, 0, 0]} scale={0.01} />

      {/* Camera Rings */}
      <group position={[0, 0, 0.0015]}>
        <mesh geometry={nodes.M3_BackCam_Ring.geometry} material={pack.camRing} position={[0.0061, 0.04875, -0.00592]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
        <mesh geometry={nodes.M3_BackCam_Frame.geometry} material={pack.camRing} position={[0.006, 0.049, -0.005]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
        <mesh geometry={nodes.M3_BackCam_Frame_Edge.geometry} material={pack.camRing} position={[0.0063, 0.0489, -0.005]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
        <mesh geometry={nodes.M3_BackCam_Frame_2.geometry} material={pack.camFrame} position={[0.006, 0.049, -0.005]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
      </group>
      {/* Camera Cases */}
      <mesh geometry={nodes.M3_BackCam_Case.geometry} material={pack.camCase} position={[0.024, 0.049, -0.0066]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
      <mesh geometry={nodes.M3_BackCam_Case_2.geometry} material={pack.camCase} position={[0, 0, -0.0014]} scale={0.01} />
      <mesh geometry={nodes.M3_BackCam_Case_3.geometry} material={pack.camCase} position={[0, 0, -0.0021]} scale={0.01} />
      <mesh geometry={nodes.M3_BackCam_Case_Side.geometry} material={pack.camCase} position={[0.024, 0.049, -0.007]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
      <mesh geometry={nodes.M3_BackCam_Case_Side_2.geometry} material={pack.camCase} position={[0.024, 0.049, -0.007]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
      <mesh geometry={nodes.M3_BackCam_Sensor.geometry} material={pack.camCase} position={[-0.033, 0.027, 0]} scale={0.01} />

      {/* Camera Lenses */}
      <mesh geometry={nodes.M3_BackCam_Lense.geometry} material={pack.camLens} position={[0.024, 0.049, -0.007]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />

      {/* Camera Glass Covers */}
      <group position={[0, 0, 0.0012]}>
        <mesh geometry={nodes.M3_BackCam_Glass.geometry} material={glassMat} position={[0.024, 0.049, -0.008]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
        <mesh geometry={nodes.M3_BackCam_Glass_AO.geometry} material={glassMat} position={[0.024, 0.049, -0.006]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
        <mesh geometry={nodes.M3_FrontCam_Glass.geometry} material={glassMat} position={[0.024, 0.049, -0.009]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
        <mesh geometry={nodes.M3_Flash_Glass.geometry} material={glassMat} position={[0, 0, -0.003]} scale={0.01} />
      </group>

      {/* Holes */}
      <mesh geometry={nodes.M3_USB_1.geometry} material={pack.hole} position={[0, -0.077, 0]} scale={0.001} />
      <mesh geometry={nodes.M3_USB_2.geometry} material={pack.hole} position={[0, -0.077, 0]} scale={0.001} />
      {/*<mesh geometry={nodes.M3_Blackhole.geometry} material={pack.hole} position={[-0.03375, 0.0277, 0.00021]} scale={0.01} />*/}
    </group>
  );
});

// Preload the single GLB + small display textures
useGLTF.preload(GLB, true);
useTexture.preload(Object.values(DISPLAY_TEXTURES));
