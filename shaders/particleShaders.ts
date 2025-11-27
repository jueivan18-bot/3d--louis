export const vertexShader = `
  uniform float uTime;
  uniform float uSize;
  uniform float uScale;
  
  attribute float aScale;
  attribute vec3 aRandom;
  
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    
    // Add subtle breathing motion
    float breathe = sin(uTime * 2.0 + aRandom.x * 10.0) * 0.05;
    pos += normalize(pos) * breathe;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    
    // Size attenuation based on depth
    // Add pulsing effect: varies with time and random offset
    float pulse = 1.0 + 0.3 * sin(uTime * 4.0 + aRandom.y * 15.0);
    gl_PointSize = uSize * aScale * pulse * (uScale / -mvPosition.z);
    
    gl_Position = projectionMatrix * mvPosition;
    
    // Pass randomness to fragment for twinkling
    vAlpha = 0.5 + 0.5 * sin(uTime * 3.0 + aRandom.y * 20.0);
  }
`;

export const fragmentShader = `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    // Circular particle shape with soft edge
    vec2 xy = gl_PointCoord.xy - vec2(0.5);
    float ll = length(xy);
    
    if (ll > 0.5) discard;
    
    // Radial gradient glow
    float strength = (0.5 - ll) * 2.0;
    strength = pow(strength, 1.5); // sharpen the falloff

    gl_FragColor = vec4(uColor, strength * vAlpha);
  }
`;