// Aurora / wireframe geometry shader — used by HeroGlobe
export const auroraVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uDistort;

  varying vec3 vNormal;
  varying vec3 vPos;
  varying float vDisplace;

  // Simplex noise helpers (compact)
  vec3 mod289v3(vec3 x){ return x - floor(x*(1./289.))*289.;}
  vec4 mod289v4(vec4 x){ return x - floor(x*(1./289.))*289.;}
  vec4 permute4(vec4 x){ return mod289v4(((x*34.)+1.)*x);}
  vec4 taylorIS(vec4 r){ return 1.79284291400159 - .85373472095314*r;}

  float snoise(vec3 v){
    const vec2 C = vec2(1./6.,1./3.);
    vec4 i = floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.-g;
    vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-.5;
    i=mod289v3(i);
    vec4 p=permute4(permute4(permute4(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
    vec3 ns=.142857142857*C.yzx-C.xzx;
    vec4 j=p-49.*floor(p*ns.z*ns.z);
    vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.*x_);
    vec4 xv=x_*ns.x+ns.yyyy; vec4 yv=y_*ns.x+ns.yyyy;
    vec4 h=1.-abs(xv)-abs(yv);
    vec4 b0=vec4(xv.xy,yv.xy); vec4 b1=vec4(xv.zw,yv.zw);
    vec4 s0=floor(b0)*2.+1.; vec4 s1=floor(b1)*2.+1.;
    vec4 sh=-step(h,vec4(0.));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y);
    vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorIS(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
    vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);
    m=m*m;
    return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }

  void main(){
    vNormal = normalize(normalMatrix * normal);
    vec3 pos = position;

    float n = snoise(pos * 1.5 + vec3(uTime * 0.4, uTime * 0.25, 0.));
    float n2 = snoise(pos * 2.5 + vec3(0., uTime * 0.3, uTime * 0.2));

    vDisplace = n * 0.5 + 0.5;
    pos += normal * (n * 0.18 + n2 * 0.08) * uDistort;
    vPos = pos;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const auroraFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPos;
  varying float vDisplace;

  void main(){
    vec3 camDir = normalize(cameraPosition - vPos);
    float rim = 1.0 - max(dot(vNormal, camDir), 0.0);

    // Aurora palette: violet → cyan → pink
    vec3 c1 = vec3(0.43, 0.18, 1.0);   // violet
    vec3 c2 = vec3(0.18, 0.75, 1.0);   // cyan
    vec3 c3 = vec3(1.0,  0.35, 0.75);  // pink

    float t = fract(vDisplace + uTime * 0.12);
    vec3 col = mix(c1, c2, smoothstep(0.0, 0.5, t));
    col      = mix(col, c3, smoothstep(0.5, 1.0, t));

    // Rim glow
    float glow = pow(rim, 2.5);
    col = mix(col * 0.5, col, glow);

    float alpha = 0.3 + glow * 0.55 + vDisplace * 0.15;
    gl_FragColor = vec4(col, alpha);
  }
`;
