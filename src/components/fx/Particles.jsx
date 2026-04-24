import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { gsap } from 'gsap';

const FULL_OPACITY = 0.55;

/**
 * Bubble-like particles rising behind the model.
 * Hot-path is alloc-free: no new Color/Vector in useFrame.
 */
const COUNT = 420;
const SPREAD_X = 3.2;
const HEIGHT = 6;
const HALF_H = HEIGHT * 0.5;

export function Particles({ color = '#c9a8ff', show = true }) {
  const ref = useRef();
  const curColRef = useRef(new THREE.Color(color));
  const tgtColRef = useRef(new THREE.Color(color));

  // Fade in/out when show toggles
  useEffect(() => {
    const mat = ref.current?.material;
    if (!mat) return;
    gsap.to(mat, {
      opacity: show ? FULL_OPACITY : 0,
      duration: show ? 1.8 : 0.4,
      ease: show ? 'power2.out' : 'power2.in',
    });
  }, [show]);

  // Static per-particle buffers
  const { pos, spd, pha } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const spd = new Float32Array(COUNT);
    const pha = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * SPREAD_X;
      pos[i * 3 + 1] = (Math.random() - 0.5) * HEIGHT - 1;
      pos[i * 3 + 2] = -1.5 - Math.random() * 2.5;
      spd[i] = 0.15 + Math.random() * 0.35;
      pha[i] = Math.random() * Math.PI * 2;
    }
    return { pos, spd, pha };
  }, []);

  // Update target color only when prop changes (no per-frame allocation)
  useEffect(() => { tgtColRef.current.set(color); }, [color]);

  useFrame((state) => {
    const pts = ref.current;
    if (!pts) return;
    const p = pts.geometry.attributes.position.array;
    const t = state.clock.elapsedTime;

    // Smooth color blend toward target (reuses cached colors)
    curColRef.current.lerp(tgtColRef.current, 0.02);
    pts.material.color.copy(curColRef.current);

    // Position updates — single pass, minimal work
    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      p[i3 + 1] += spd[i] * 0.004;
      p[i3]     += Math.sin(t * 0.3 + pha[i]) * 0.0006;

      if (p[i3 + 1] > HALF_H) {
        p[i3 + 1] = -HALF_H - Math.random() * 0.5;
        p[i3]     = (Math.random() - 0.5) * SPREAD_X;
        p[i3 + 2] = -1.5 - Math.random() * 2.5;
      }
    }
    pts.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref} renderOrder={-1} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={pos} count={COUNT} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.050}
        color={color}
        transparent
        opacity={0}
        depthWrite={false}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
