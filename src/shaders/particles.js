// Simplified, robust Simplex noise for particles
export const particleVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aSpeed;
  attribute float aOffset;

  uniform float uTime;
  uniform float uScrollY;
  uniform vec2  uMouse;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying vec3  vColor;

  float snoise(vec3 v) {
      return fract(sin(dot(v, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
  }

  void main() {
    vec3 pos = position;
    float t = uTime * aSpeed * 0.2 + aOffset;
    
    // Smooth drifty motion
    pos.x += sin(t) * 0.5;
    pos.y += cos(t * 0.8) * 0.5 - uScrollY * 0.0005;
    pos.z += sin(t * 0.5) * 0.5;

    // Mouse parallax
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vec2 screen = (projectionMatrix * mvPos).xy;
    float mdist = distance(screen * 0.5, uMouse);
    pos.z += smoothstep(0.4, 0.0, mdist) * 0.8;

    vAlpha = smoothstep(-7.0, 3.0, pos.z) * 0.6;
    vColor = mix(vec3(0.4, 0.2, 0.9), vec3(0.2, 0.8, 1.0), sin(t) * 0.5 + 0.5);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * uPixelRatio * (300.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

export const particleFragmentShader = /* glsl */ `
  varying float vAlpha;
  varying vec3  vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, vAlpha * (1.0 - d * 2.0));
  }
`;
