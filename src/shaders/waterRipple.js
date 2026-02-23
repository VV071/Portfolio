// Water Ripple Shader for Intro Animation
export const waterRippleShader = {
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vPosition;
    uniform float uTime;
    uniform vec2 uRippleCenter;
    uniform float uRippleStrength;
    uniform float uRippleSize;
    
    void main() {
      vUv = uv;
      vPosition = position;
      
      vec3 pos = position;
      
      // Calculate distance from ripple center
      float dist = distance(uv, uRippleCenter);
      
      // Create expanding ripple wave
      float ripple = sin(dist * uRippleSize - uTime * 3.0) * exp(-dist * 3.0);
      
      // Displace vertices based on ripple
      pos.z += ripple * uRippleStrength;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  
  fragmentShader: `
    varying vec2 vUv;
    varying vec3 vPosition;
    uniform float uTime;
    uniform vec2 uRippleCenter;
    uniform float uProgress;
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    uniform vec3 uColor3;
    
    // Noise function for water texture
    float random(vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
    }
    
    float noise(vec2 st) {
      vec2 i = floor(st);
      vec2 f = fract(st);
      float a = random(i);
      float b = random(i + vec2(1.0, 0.0));
      float c = random(i + vec2(0.0, 1.0));
      float d = random(i + vec2(1.0, 1.0));
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
    }
    
    void main() {
      // Calculate distance from ripple center
      float dist = distance(vUv, uRippleCenter);
      
      // Create ripple effect
      float ripple = sin(dist * 20.0 - uTime * 3.0) * exp(-dist * 2.0);
      
      // Add noise for water texture
      float n = noise(vUv * 10.0 + uTime * 0.5);
      
      // Create gradient based on position and ripple
      float gradient = smoothstep(0.0, 1.0, dist + ripple * 0.1);
      
      // Mix colors based on gradient and progress
      vec3 color = mix(uColor1, uColor2, gradient);
      color = mix(color, uColor3, ripple * 0.5 + 0.5);
      
      // Add subtle shimmer
      color += n * 0.05;
      
      // Apply progress for fade out
      float alpha = 1.0 - uProgress;
      
      gl_FragColor = vec4(color, alpha);
    }
  `
};
