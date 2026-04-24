import { useRef, useEffect, useState } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { gsap } from 'gsap';
import * as THREE from 'three';
import { PhoneBody } from './PhoneBody.jsx';
import { SPen } from './SPen.jsx';
import { Particles } from './fx/Particles.jsx';
import { ULTRA_COLORS } from '../config/colors.js';

// ========== CONSTANTS (tuned values) ==========
const PHONE_FINAL = {
  position: { x: 0.08, y: 0, z: 0 },
  rotation: { x: 0.03, y: 0, z: 0 },
  scale: 7.5,
};

const PEN_DEFAULT = {
  posX: 0.0, posY: -20, posZ: 0.25,
  rotX: 0, rotY: 0, rotZ: 0,
  scale: 1.0,
};

const LIGHTING = { ambient: 3.1, directional: 2.5 };

// ========== CINEMATIC PHASES ==========
const P1 = {
  duration: 2.00,
  camStartX: 2.75, camStartY: -3.0, camStartZ: 4.55,
  camEndX: -0.4, camEndY: -1.7, camEndZ: 2.65,
  phonePosStartY: -3.0, phonePosEndY: -0.7,
  phoneRotStartX: 2.18, phoneRotStartY: 1.56,
  phoneRotEndX: 0.21, phoneRotEndY: 3.42,
  scaleStart: 0.11, scaleOvershoot: 1.04,
};

const P2 = {
  duration: 1.20,
  camEndX: 1.20, camEndY: -2.1, camEndZ: 2.10,
  phonePosEndY: 0.35,
  phoneRotEndX: 0.06, phoneRotEndY: 0.86,
};

const P3 = {
  duration: 0.50,
  penPosStartX: 0.0, penPosStartY: 0.0, penPosStartZ: 0.25,
  penPosEndX: 0.0, penPosEndY: -3.5, penPosEndZ: 0.25,
  penRotStartX: 0, penRotStartY: 0, penRotStartZ: 0,
  penRotEndX: 0, penRotEndY: 0, penRotEndZ: 0,
  penScaleStart: 1.0, penScaleEnd: 1.0,
};

const P4 = {
  duration: 1.00,
  camEndX: 2.15, camEndY: 0.00, camEndZ: 2.15,
  phonePosEndX: 0.00, phonePosEndY: 0.00, phonePosEndZ: 0.00,
  phoneRotEndX: 0.00, phoneRotEndY: 4.60, phoneRotEndZ: 0.00,
  penPosEndX: 0.0, penPosEndY: -20, penPosEndZ: 0.0,
  penRotEndX: 0.00, penRotEndY: 0.00, penRotEndZ: 0.00,
  penScaleEnd: 1.00,
};

const P5 = {
  duration: 1.85,
  camEndX: -0.6, camEndY: -0.5, camEndZ: 3.90,
  phonePosEndX: 0.02, phonePosEndY: 0.00, phonePosEndZ: 0.00,
  phoneRotEndX: -0.30, phoneRotEndY: 6.38, phoneRotEndZ: 0.00,
  penPosEndX: -1.5, penPosEndY: -1.0, penPosEndZ: 0.40,
  penRotEndX: 0.00, penRotEndY: 0.00, penRotEndZ: -0.20,
  penScaleEnd: 1.00,
};

// ========== IDLE POSE (after UI opens) ==========
const IDLE = {
  rotateSpeed: 0.28,
  phonePosX: 0.09, phonePosY: 0.00, phonePosZ: -0.30,
  phoneRotX: 0.00, phoneRotY: 12.40, phoneRotZ: 0.00,
  penPosX: -9.0, penPosY: -4.9, penPosZ: 0.27,
  penRotX: 3.14, penRotY: -3.10, penRotZ: -0.20,
};

function getScale(w, h) {
  const m = Math.min(w, h);
  if (m <= 260) return 7;
  if (m <= 340) return 7.5;
  return 8;
}

export default function Scene({ onLoaded, onCinematicEnd, phase, color }) {
  const mainGroup = useRef();
  const penLocal = useRef();
  const { camera, size, gl } = useThree();
  const [interactive, setInteractive] = useState(false);
  const [penColor, setPenColor] = useState(color);
  const prevColorRef = useRef(color);
  const colorAnimRef = useRef(false);
  const tlRef = useRef(null);
  const isDraggingRef = useRef(false);

  // ========== SETUP ==========
  useEffect(() => { gl.setClearColor(new THREE.Color('#2D2B4A'), 0); }, [gl]);
  useEffect(() => { camera.position.set(0, 0.2, 4.5); camera.lookAt(0, 0, 0); }, [camera]);
  useEffect(() => {
    if (phase === 'loading' && mainGroup.current) mainGroup.current.visible = false;
  }, [phase]);

  // ========== CINEMATIC (Phase 1 → 2 → 3 → 4 → 5) ==========
  useEffect(() => {
    if (phase !== 'reveal') return;
    if (!mainGroup.current || !penLocal.current) return;

    const g = mainGroup.current;
    const p = penLocal.current;
    const S = getScale(size.width, size.height);
    const lookAt = () => camera.lookAt(0, 0, 0);

    // Reset to Phase 1 start
    g.visible = true;
    g.scale.set(S * P1.scaleStart, S * P1.scaleStart, S * P1.scaleStart);
    g.position.set(0, P1.phonePosStartY, 0);
    g.rotation.set(P1.phoneRotStartX, P1.phoneRotStartY, 0);
    camera.position.set(P1.camStartX, P1.camStartY, P1.camStartZ);
    lookAt();

    p.visible = true;
    p.position.set(PEN_DEFAULT.posX * 0.01, PEN_DEFAULT.posY * 0.01, PEN_DEFAULT.posZ * 0.01);
    p.rotation.set(PEN_DEFAULT.rotX, PEN_DEFAULT.rotY, PEN_DEFAULT.rotZ);
    p.scale.set(PEN_DEFAULT.scale, PEN_DEFAULT.scale, PEN_DEFAULT.scale);

    const tl = gsap.timeline({ onComplete: () => onCinematicEnd?.() });
    tlRef.current = tl;

    // ===== PHASE 1: PUNCH IN =====
    tl.to(camera.position, {
      x: P1.camEndX, y: P1.camEndY, z: P1.camEndZ,
      duration: P1.duration, ease: 'power4.out', onUpdate: lookAt,
    }, 0);
    tl.to(g.scale, { x: S, y: S, z: S,
      duration: P1.duration, ease: `back.out(${P1.scaleOvershoot * 2})`,
    }, 0);
    tl.to(g.position, { x: 0, y: P1.phonePosEndY, z: 0,
      duration: P1.duration, ease: 'power3.out',
    }, 0);
    tl.to(g.rotation, { x: P1.phoneRotEndX, y: P1.phoneRotEndY, z: 0.03,
      duration: P1.duration, ease: 'power2.out',
    }, 0);

    // ===== PHASE 2: SIDE TILT =====
    const p2Start = P1.duration;
    const p2End = p2Start + P2.duration;
    tl.to(camera.position, {
      x: P2.camEndX, y: P2.camEndY, z: P2.camEndZ,
      duration: P2.duration, ease: 'power2.inOut', onUpdate: lookAt,
    }, p2Start);
    tl.to(g.position, { y: P2.phonePosEndY,
      duration: P2.duration, ease: 'power2.inOut',
    }, p2Start);
    tl.to(g.rotation, { x: P2.phoneRotEndX, y: P2.phoneRotEndY,
      duration: P2.duration, ease: 'power2.inOut',
    }, p2Start);

    // ===== PHASE 3: PEN ANIMATION =====
    const p3Start = p2End;
    const p3End = p3Start + P3.duration;
    tl.fromTo(p.position,
      { x: P3.penPosStartX * 0.01, y: P3.penPosStartY * 0.01, z: P3.penPosStartZ * 0.01 },
      { x: P3.penPosEndX * 0.01, y: P3.penPosEndY * 0.01, z: P3.penPosEndZ * 0.01,
        duration: P3.duration, ease: 'power3.out' }, p3Start);
    tl.fromTo(p.rotation,
      { x: P3.penRotStartX, y: P3.penRotStartY, z: P3.penRotStartZ },
      { x: P3.penRotEndX, y: P3.penRotEndY, z: P3.penRotEndZ,
        duration: P3.duration, ease: 'power2.inOut' }, p3Start);
    tl.fromTo(p.scale,
      { x: P3.penScaleStart, y: P3.penScaleStart, z: P3.penScaleStart },
      { x: P3.penScaleEnd, y: P3.penScaleEnd, z: P3.penScaleEnd,
        duration: P3.duration, ease: 'back.out(1.5)' }, p3Start);

    // ===== PHASE 4: PHONE + PEN =====
    const p4Start = p3End;
    const p4End = p4Start + P4.duration;
    tl.to(camera.position, {
      x: P4.camEndX, y: P4.camEndY, z: P4.camEndZ,
      duration: P4.duration, ease: 'power2.inOut', onUpdate: lookAt,
    }, p4Start);
    tl.to(g.position, {
      x: P4.phonePosEndX, y: P4.phonePosEndY, z: P4.phonePosEndZ,
      duration: P4.duration, ease: 'power2.inOut',
    }, p4Start);
    tl.to(g.rotation, {
      x: P4.phoneRotEndX, y: P4.phoneRotEndY, z: P4.phoneRotEndZ,
      duration: P4.duration, ease: 'power2.inOut',
    }, p4Start);
    tl.to(p.position, {
      x: P4.penPosEndX * 0.01, y: P4.penPosEndY * 0.01, z: P4.penPosEndZ * 0.01,
      duration: P4.duration, ease: 'power2.inOut',
    }, p4Start);
    tl.to(p.rotation, {
      x: P4.penRotEndX, y: P4.penRotEndY, z: P4.penRotEndZ,
      duration: P4.duration, ease: 'power2.inOut',
    }, p4Start);
    tl.to(p.scale, {
      x: P4.penScaleEnd, y: P4.penScaleEnd, z: P4.penScaleEnd,
      duration: P4.duration, ease: 'back.out(1.3)',
    }, p4Start);

    // ===== PHASE 5: HERO FINAL =====
    const p5Start = p4End;
    tl.to(camera.position, {
      x: P5.camEndX, y: P5.camEndY, z: P5.camEndZ,
      duration: P5.duration, ease: 'power2.inOut', onUpdate: lookAt,
    }, p5Start);
    tl.to(g.position, {
      x: P5.phonePosEndX, y: P5.phonePosEndY, z: P5.phonePosEndZ,
      duration: P5.duration, ease: 'power2.inOut',
    }, p5Start);
    tl.to(g.rotation, {
      x: P5.phoneRotEndX, y: P5.phoneRotEndY, z: P5.phoneRotEndZ,
      duration: P5.duration, ease: 'power2.inOut',
    }, p5Start);
    tl.to(p.position, {
      x: P5.penPosEndX * 0.01, y: P5.penPosEndY * 0.01, z: P5.penPosEndZ * 0.01,
      duration: P5.duration, ease: 'power2.inOut',
    }, p5Start);
    tl.to(p.rotation, {
      x: P5.penRotEndX, y: P5.penRotEndY, z: P5.penRotEndZ,
      duration: P5.duration, ease: 'power2.inOut',
    }, p5Start);
    tl.to(p.scale, {
      x: P5.penScaleEnd, y: P5.penScaleEnd, z: P5.penScaleEnd,
      duration: P5.duration, ease: 'back.out(1.3)',
    }, p5Start);

    return () => { if (tlRef.current) tlRef.current.kill(); };
  }, [phase, camera, size, onCinematicEnd]);

  // ========== IDLE POSE TWEEN (smooth Phase 5 → idle) ==========
  useEffect(() => {
    if (phase !== 'ui') return;
    const g = mainGroup.current; const p = penLocal.current;
    if (!g || !p) return;
    if (colorAnimRef.current) return;

    const duration = 0.9;
    const ease = 'power2.inOut';
    const tl = gsap.timeline();
    tl.to(g.position, { x: IDLE.phonePosX, y: IDLE.phonePosY, z: IDLE.phonePosZ, duration, ease }, 0);
    tl.to(g.rotation, { x: IDLE.phoneRotX, y: IDLE.phoneRotY, z: IDLE.phoneRotZ, duration, ease }, 0);
    tl.to(p.position, { x: IDLE.penPosX * 0.01, y: IDLE.penPosY * 0.01, z: IDLE.penPosZ * 0.01, duration, ease }, 0);
    tl.to(p.rotation, { x: IDLE.penRotX, y: IDLE.penRotY, z: IDLE.penRotZ, duration, ease }, 0);

    return () => tl.kill();
  }, [phase]);

  useEffect(() => {
    if (phase === 'showcase' || phase === 'ui') setInteractive(true);
  }, [phase]);

  // ========== AUTO-ROTATE (after UI, pauses during drag) ==========
  useFrame((_, delta) => {
    if (phase !== 'ui') return;
    if (colorAnimRef.current) return;
    if (isDraggingRef.current) return;
    if (!mainGroup.current) return;
    mainGroup.current.rotation.y += delta * IDLE.rotateSpeed;
  });

  // ========== DRAG-TO-ROTATE (X: free 360°, Y: clamped) ==========
  useEffect(() => {
    if (phase !== 'ui') return;
    const canvas = gl.domElement;
    const X_SENSITIVITY = 0.01;   // horizontal drag → Y rotation
    const Y_SENSITIVITY = 0.008;  // vertical drag → X rotation
    const X_CLAMP = Math.PI / 4;  // ±45° tilt limit
    let lastX = 0, lastY = 0;

    const onDown = (e) => {
      isDraggingRef.current = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!isDraggingRef.current) return;
      const g = mainGroup.current;
      if (!g) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      g.rotation.y += dx * X_SENSITIVITY;
      g.rotation.x = THREE.MathUtils.clamp(
        g.rotation.x + dy * Y_SENSITIVITY,
        -X_CLAMP,
        X_CLAMP
      );
    };
    const onUp = (e) => {
      isDraggingRef.current = false;
      canvas.releasePointerCapture?.(e.pointerId);
    };

    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('pointerleave', onUp);

    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onUp);
      canvas.style.touchAction = '';
    };
  }, [phase, gl]);

  // ========== COLOR CHANGE: phone rotates, pen MAGIC effect ==========
  useEffect(() => {
    if (color === prevColorRef.current) return;
    prevColorRef.current = color;
    if (!interactive) { setPenColor(color); return; }
    const g = mainGroup.current;
    const p = penLocal.current;
    if (!g || !p) return;

    colorAnimRef.current = true;
    const S = PHONE_FINAL.scale;
    const phoneBaseRotY = g.rotation.y;
    const phoneBaseY = g.position.y;
    const phoneSpinDur = 1.2;

    // PHONE: 360° spin + subtle lift
    const phoneTl = gsap.timeline({ onComplete: () => { colorAnimRef.current = false; } });
    phoneTl.to(g.scale, { x: S * 0.82, y: S * 0.82, z: S * 0.82, duration: 0.35, ease: 'power2.in' }, 0);
    phoneTl.to(g.rotation, { y: phoneBaseRotY + Math.PI * 2, duration: phoneSpinDur, ease: 'power2.inOut' }, 0);
    phoneTl.to(g.position, { y: phoneBaseY + 0.08, duration: 0.6, ease: 'power2.out' }, 0.1);
    phoneTl.to(g.position, { y: phoneBaseY, duration: 0.4, ease: 'bounce.out' }, 0.7);
    phoneTl.to(g.scale, { x: S, y: S, z: S, duration: 0.4, ease: 'back.out(2.5)' }, 0.85);

    // PEN: counter-rotate to cancel phone's spin + MAGIC disappear/reappear
    const penBaseRotY = p.rotation.y;
    const penBaseScale = p.scale.x;
    const penBaseRotZ = p.rotation.z;
    const penTl = gsap.timeline();

    // 1) Counter-rotation (stays fixed in world-space while parent group spins)
    penTl.to(p.rotation, {
      y: penBaseRotY - Math.PI * 2,
      duration: phoneSpinDur,
      ease: 'power2.inOut',
    }, 0);

    // 2) MAGIC: shrink to 0 (disappear), pause, bloom back with new color
    penTl.to(p.scale, {
      x: 0.001, y: 0.001, z: 0.001,
      duration: 0.30, ease: 'power2.in',
    }, 0);
    // tiny rotation flourish during disappear
    penTl.to(p.rotation, {
      z: penBaseRotZ + 0.6,
      duration: 0.30, ease: 'power2.in',
    }, 0);
    // bloom back
    penTl.to(p.scale, {
      x: penBaseScale, y: penBaseScale, z: penBaseScale,
      duration: 0.55, ease: 'back.out(2.8)',
    }, 0.65);
    penTl.to(p.rotation, {
      z: penBaseRotZ,
      duration: 0.55, ease: 'power2.out',
    }, 0.65);

    // Swap pen color while it's invisible (scale ≈ 0)
    const penColorSwap = gsap.delayedCall(0.45, () => setPenColor(color));

    return () => { phoneTl.kill(); penTl.kill(); penColorSwap.kill(); };
  }, [color, interactive]);

  const ac = ULTRA_COLORS.find(c => c.key === color) || ULTRA_COLORS[0];
  const penAc = ULTRA_COLORS.find(c => c.key === penColor) || ULTRA_COLORS[0];

  return (
    <>
      <ambientLight intensity={LIGHTING.ambient} color="#ffffff" />
      <directionalLight position={[5, 5, 5]} intensity={LIGHTING.directional} color="#ffffff" />
      <directionalLight position={[-5, 5, 5]} intensity={LIGHTING.directional * 0.9} color="#ffffff" />
      <directionalLight position={[0, -5, 5]} intensity={LIGHTING.directional * 0.75} color="#ffffff" />
      <directionalLight position={[0, 5, -5]} intensity={LIGHTING.directional * 0.6} color="#ffffff" />

      <Particles color={ac.bg.accent} show={phase === 'showcase' || phase === 'ui'} />

      <group
        ref={mainGroup}
        position={[PHONE_FINAL.position.x, PHONE_FINAL.position.y, PHONE_FINAL.position.z]}
        rotation={[PHONE_FINAL.rotation.x, PHONE_FINAL.rotation.y, PHONE_FINAL.rotation.z]}
        scale={PHONE_FINAL.scale}
      >
        <PhoneBody color={color} onLoaded={onLoaded} />
        <group
          ref={penLocal}
          position={[PEN_DEFAULT.posX * 0.01, PEN_DEFAULT.posY * 0.01, PEN_DEFAULT.posZ * 0.01]}
          rotation={[PEN_DEFAULT.rotX, PEN_DEFAULT.rotY, PEN_DEFAULT.rotZ]}
          scale={PEN_DEFAULT.scale}
        >
          <SPen tintColor={penAc.penTint} />
        </group>
      </group>
    </>
  );
}
