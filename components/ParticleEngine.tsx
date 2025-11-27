import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EngineConfig, Landmark, ParticleMode } from '../types';
import { assignParticleToBone, getPointOnBone, SKELETON_BONES } from '../utils/skeletonUtils';
import { vertexShader, fragmentShader } from '../shaders/particleShaders';

interface ParticleEngineProps {
  landmarks: Landmark[] | null;
  config: EngineConfig;
}

const ParticleEngine: React.FC<ParticleEngineProps> = ({ landmarks, config }) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Initialize Geometry Buffers
  const { positions, randoms, scales } = useMemo(() => {
    const pos = new Float32Array(config.particleCount * 3);
    const rnd = new Float32Array(config.particleCount * 3);
    const scl = new Float32Array(config.particleCount);

    for (let i = 0; i < config.particleCount; i++) {
      // Start in a random cloud
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;

      rnd[i * 3] = Math.random();
      rnd[i * 3 + 1] = Math.random();
      rnd[i * 3 + 2] = Math.random();
      
      scl[i] = 0.5 + Math.random() * 0.5;
    }
    return { positions: pos, randoms: rnd, scales: scl };
  }, [config.particleCount]);

  // Shader Uniforms
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(config.color) },
    uSize: { value: config.particleSize },
    uScale: { value: window.innerHeight / 2.0 },
  }), []);

  // Update uniforms when config changes
  useEffect(() => {
    uniforms.uColor.value.set(config.color);
    uniforms.uSize.value = config.particleSize;
  }, [config, uniforms]);

  // Frame Loop
  useFrame((state, delta) => {
    if (!pointsRef.current) return;

    // Update Time Uniform
    uniforms.uTime.value = state.clock.elapsedTime;
    const time = state.clock.elapsedTime;

    const positionsAttribute = pointsRef.current.geometry.attributes.position;
    const array = positionsAttribute.array as Float32Array;
    
    // Lerp Factor: Lower = more trail/smoke (0.05 - 0.1), Higher = energetic/snap (0.2 - 0.4)
    // Adjusted to create a "smoky trail" effect while maintaining responsiveness
    const lerpFactor = config.mode === ParticleMode.ENERGY ? 0.15 : 0.08;
    
    // If no person detected, form a resting cloud
    if (!landmarks || landmarks.length === 0) {
      for (let i = 0; i < config.particleCount; i++) {
        const i3 = i * 3;
        // Idle Animation: Floating noise field
        const targetX = Math.sin(time * 0.5 + i * 0.001) * 5 + (randoms[i3] - 0.5) * 10;
        const targetY = Math.cos(time * 0.3 + i * 0.002) * 5 + (randoms[i3+1] - 0.5) * 10;
        const targetZ = (randoms[i3+2] - 0.5) * 5;

        array[i3] += (targetX - array[i3]) * 0.01;
        array[i3 + 1] += (targetY - array[i3 + 1]) * 0.01;
        array[i3 + 2] += (targetZ - array[i3 + 2]) * 0.01;
      }
    } else {
      // MAP PARTICLES TO SKELETON
      for (let i = 0; i < config.particleCount; i++) {
        const boneIndex = assignParticleToBone(i, config.particleCount);
        const bone = SKELETON_BONES[boneIndex];
        
        // Calculate Target Position
        const target = getPointOnBone(bone, landmarks, config.spread, config.mode);
        const i3 = i * 3;

        // --- SMOKE & ENERGY LOGIC ---
        
        // Check if particle is "lost" or needs to drift (invisible landmark)
        const isHidden = target.x > 5000;
        
        if (isHidden) {
             // Upward Drift (Smoke effect)
             // Speed varies by particle random value
             const riseSpeed = 0.05 + randoms[i3 + 1] * 0.1;
             array[i3 + 1] += riseSpeed; 
             
             // Horizontal turbulence
             array[i3] += Math.sin(time * 2.0 + randoms[i3] * 10.0) * 0.05;
             array[i3 + 2] += Math.cos(time * 1.5 + randoms[i3 + 2] * 10.0) * 0.05;
             
             // Respawn logic: If too high, reset to bottom to keep flow going
             if (array[i3 + 1] > 15) {
                array[i3 + 1] = -15;
                array[i3] = (Math.random() - 0.5) * 10;
                array[i3+2] = (Math.random() - 0.5) * 5;
             }
             continue;
        }

        // --- TARGET ATTRACTION ---

        // Standard lerp to target
        let dx = target.x - array[i3];
        let dy = target.y - array[i3 + 1];
        let dz = target.z - array[i3 + 2];
        
        // Apply movement
        array[i3] += dx * lerpFactor;
        array[i3 + 1] += dy * lerpFactor;
        array[i3 + 2] += dz * lerpFactor;
        
        // --- SECONDARY MOTION (Noise/Energy) ---
        
        if (config.mode === ParticleMode.ENERGY) {
             // High frequency jitter
             const jitter = 0.15;
             array[i3] += (Math.random() - 0.5) * jitter;
             array[i3+1] += (Math.random() - 0.5) * jitter;
             array[i3+2] += (Math.random() - 0.5) * jitter;
        } else {
            // Subtle "Cloud" breathing
            const drift = 0.02;
            array[i3] += Math.sin(time * 3.0 + i) * drift;
            array[i3+1] += Math.cos(time * 2.5 + i) * drift;
        }
      }
    }

    positionsAttribute.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} key={config.particleCount}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={config.particleCount}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={config.particleCount}
          array={randoms}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aScale"
          count={config.particleCount}
          array={scales}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export default ParticleEngine;