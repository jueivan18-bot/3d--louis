import React, { useState, useCallback, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import CameraHandler from './components/CameraHandler';
import ParticleEngine from './components/ParticleEngine';
import UIOverlay from './components/UIOverlay';
import { PoseResults, EngineConfig, ParticleMode, Landmark } from './types';

const App: React.FC = () => {
  const [landmarks, setLandmarks] = useState<Landmark[] | null>(null);
  
  // Configuration State
  const [config, setConfig] = useState<EngineConfig>({
    particleCount: 5000,
    color: '#22d3ee', // Cyan default
    particleSize: 8,
    mode: ParticleMode.SKELETON,
    spread: 0.8,
  });

  const [fps, setFps] = useState(0);
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());

  // Performance Monitor
  React.useEffect(() => {
    const loop = requestAnimationFrame(function tick() {
      const now = performance.now();
      frameCount.current++;
      if (now - lastTime.current >= 1000) {
        setFps(frameCount.current);
        frameCount.current = 0;
        lastTime.current = now;
      }
      requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(loop);
  }, []);

  const handlePoseResults = useCallback((results: PoseResults) => {
    setLandmarks(results.poseLandmarks);
  }, []);

  return (
    <div className="w-full h-screen bg-black relative overflow-hidden">
      
      {/* 1. Invisible Camera Input Layer */}
      <div className="absolute pointer-events-none opacity-0">
        <CameraHandler onResults={handlePoseResults} />
      </div>

      {/* 2. 3D Rendering Layer */}
      <Canvas
        camera={{ position: [0, 0, 15], fov: 60 }}
        dpr={[1, 2]} // Handle high DPI screens
        gl={{ alpha: false, antialias: false, powerPreference: "high-performance" }}
      >
        <color attach="background" args={['#050505']} />
        
        <ParticleEngine 
          landmarks={landmarks} 
          config={config} 
        />
        
        {/* Simple ambient light to ensure visibility if basic mats used */}
        <ambientLight intensity={0.5} />
        
        {/* Orbit controls allow user to inspect the volumetric skeleton */}
        <OrbitControls 
          enableZoom={true} 
          enablePan={false} 
          minDistance={5} 
          maxDistance={25}
          autoRotate={!landmarks} // Rotate if idle
          autoRotateSpeed={0.5}
        />
      </Canvas>

      {/* 3. UI Layer */}
      <UIOverlay config={config} setConfig={setConfig} fps={fps} />
      
      {/* Vignette Effect */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,black_100%)] opacity-60"></div>
    </div>
  );
};

export default App;
