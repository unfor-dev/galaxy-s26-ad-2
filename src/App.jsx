import { useState, useCallback, Suspense, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import Scene from './components/Scene.jsx';
import { Overlay } from './components/ui/Overlay.jsx';
import { ULTRA_COLORS } from './config/colors.js';
import './styles.css';

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [phase, setPhase] = useState('loading');
  const [activeColorIdx, setActiveColorIdx] = useState(0);
  const [isShifting, setIsShifting] = useState(false);
  const prevColorIdx = useRef(activeColorIdx);
  const lastWasManualRef = useRef(false);

  const onLoaded = useCallback(() => setLoaded(true), []);
  const color = ULTRA_COLORS[activeColorIdx].key;

  // Manual color pick (user clicked): freeze auto-cycle for 8s
  const handleColorChange = useCallback((idx) => {
    lastWasManualRef.current = true;
    setActiveColorIdx(idx);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => setPhase('reveal'), 300);
    return () => clearTimeout(t);
  }, [loaded]);

  // Cinematic timeline finished → advance to UI
  const handleCinematicEnd = useCallback(() => {
    setPhase('showcase');
    setTimeout(() => setPhase('ui'), 200);
  }, []);

  // Trigger futuristic background shift when color changes
  useEffect(() => {
    if (prevColorIdx.current === activeColorIdx) return;
    prevColorIdx.current = activeColorIdx;
    setIsShifting(true);
    const t = setTimeout(() => setIsShifting(false), 1200);
    return () => clearTimeout(t);
  }, [activeColorIdx]);

  // Auto-cycle colors every 5s (8s pause after manual pick)
  useEffect(() => {
    if (phase !== 'ui') return;
    const delay = lastWasManualRef.current ? 8000 : 5000;
    lastWasManualRef.current = false;
    const t = setTimeout(() => {
      setActiveColorIdx(prev => (prev + 1) % ULTRA_COLORS.length);
    }, delay);
    return () => clearTimeout(t);
  }, [phase, activeColorIdx]);

  const uiVisible = phase === 'ui';

  return (
    <div
      className={`banner${isShifting ? ' banner--shifting' : ''}`}
      style={{ width: 300, height: 600 }}
      data-color={color}
    >
      {/* Loading overlay */}
      <div className={`banner__loader ${loaded ? 'banner__loader--done' : ''}`}>
        SAMSUNG
      </div>

      {/* 3D Canvas — transparent, gradient bg shows through */}
      <Canvas
        camera={{ position: [0, 0, 4.5], fov: 30 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <Suspense fallback={null}>
          <Scene onLoaded={onLoaded} onCinematicEnd={handleCinematicEnd} phase={phase} color={color} />
        </Suspense>
      </Canvas>

      {/* Glow — particles are in 3D scene */}
      <div className="banner__glow" />

      {/* UI Overlay */}
      <Overlay
        activeColorIdx={activeColorIdx}
        onColorChange={handleColorChange}
        uiVisible={uiVisible}
      />
    </div>
  );
}
