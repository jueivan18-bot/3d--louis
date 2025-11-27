export interface Landmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface PoseResults {
  poseLandmarks: Landmark[];
  segmentationMask?: ImageBitmap;
}

export enum ParticleMode {
  SKELETON = 'SKELETON',
  CLOUD = 'CLOUD',
  ENERGY = 'ENERGY'
}

export interface EngineConfig {
  particleCount: number;
  color: string;
  particleSize: number;
  mode: ParticleMode;
  spread: number; // how tight the particles adhere to bones
}

export interface BoneDefinition {
  start: number;
  end: number;
  weight: number; // thickness/density of this bone
}