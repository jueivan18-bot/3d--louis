import { BoneDefinition, Landmark } from '../types';
import * as THREE from 'three';

// MediaPipe Pose Landmark Indices
// 0-10: Face (Nose, Eyes, Ears, Mouth)
// 11-12: Shoulders
// 13-14: Elbows
// 15-16: Wrists
// 23-24: Hips
// 25-26: Knees
// 27-28: Ankles

export const SKELETON_BONES: BoneDefinition[] = [
  // Torso (Core)
  { start: 11, end: 12, weight: 2.0 }, // Clavicle
  { start: 23, end: 24, weight: 2.0 }, // Hips
  { start: 11, end: 23, weight: 3.0 }, // Left Side
  { start: 12, end: 24, weight: 3.0 }, // Right Side
  
  // Arms
  { start: 11, end: 13, weight: 1.5 }, // L Upper Arm
  { start: 13, end: 15, weight: 1.2 }, // L Forearm
  { start: 12, end: 14, weight: 1.5 }, // R Upper Arm
  { start: 14, end: 16, weight: 1.2 }, // R Forearm
  
  // Legs
  { start: 23, end: 25, weight: 2.0 }, // L Thigh
  { start: 25, end: 27, weight: 1.5 }, // L Shin
  { start: 24, end: 26, weight: 2.0 }, // R Thigh
  { start: 26, end: 28, weight: 1.5 }, // R Shin

  // Head (Simplified Box/Cross)
  { start: 9, end: 10, weight: 1.0 },  // Mouth
  { start: 0, end: 9, weight: 1.0 },   // Nose to Mouth L
  { start: 0, end: 10, weight: 1.0 },  // Nose to Mouth R
  { start: 7, end: 8, weight: 1.0 },   // Ears
];

/**
 * Assigns a specific bone to a particle index to ensure even distribution.
 */
export const assignParticleToBone = (particleIndex: number, totalParticles: number): number => {
  return particleIndex % SKELETON_BONES.length;
};

/**
 * Calculates a 3D position on a bone segment with added volumetric noise.
 */
export const getPointOnBone = (
  bone: BoneDefinition,
  landmarks: Landmark[],
  spread: number,
  mode: string
): THREE.Vector3 => {
  const start = landmarks[bone.start];
  const end = landmarks[bone.end];

  // If confidence is low or point missing, return a vector far away to hide it
  if (!start || !end || (start.visibility && start.visibility < 0.5) || (end.visibility && end.visibility < 0.5)) {
    return new THREE.Vector3(9999, 9999, 9999);
  }

  // Convert normalized coordinates (0..1) to World Space roughly centered
  // In Three.js, we usually map 0..1 to -5..5 or similar
  const vStart = new THREE.Vector3(
    (start.x - 0.5) * -10, // Flip X for mirror effect
    (start.y - 0.5) * -10, // Invert Y because screen Y is down
    start.z * -2           // Scale Z
  );
  
  const vEnd = new THREE.Vector3(
    (end.x - 0.5) * -10,
    (end.y - 0.5) * -10,
    end.z * -2
  );

  // Linear interpolation factor (random point along the bone)
  const t = Math.random();
  const position = new THREE.Vector3().lerpVectors(vStart, vEnd, t);

  // Add Noise / Volume
  // Torso bones get more volume
  const isTorso = [11, 12, 23, 24].includes(bone.start) && [11, 12, 23, 24].includes(bone.end);
  const volumeMultiplier = isTorso ? 2.5 : 1.0;

  const theta = Math.random() * Math.PI * 2;
  const phi = Math.random() * Math.PI;
  const r = Math.random() * spread * volumeMultiplier * bone.weight * 0.2;

  position.x += r * Math.sin(phi) * Math.cos(theta);
  position.y += r * Math.sin(phi) * Math.sin(theta);
  position.z += r * Math.cos(phi);

  return position;
};
