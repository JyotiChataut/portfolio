export const vertexShader = `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const fragmentShader = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uScroll;
uniform vec2 uPointer;
uniform vec2 uRes;
uniform float uIntensity;
const vec3 BG = vec3(0.0, 0.118, 0.169);
const vec3 TEAL = vec3(0.090, 0.353, 0.314);
const vec3 MINT = vec3(0.902, 0.976, 0.937);
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = vUv; p.x *= aspect;
  float ang = radians(28.0) + (uPointer.x - 0.5) * 0.12;
  vec2 dir = vec2(cos(ang), sin(ang));
  vec2 nrm = vec2(-dir.y, dir.x);
  float cx = (0.55 + 0.10 * sin(uTime * 0.12) - uScroll * 0.35) * aspect;
  float d = dot(p - vec2(cx, 0.0), nrm);
  float core = exp(-d * d / 0.035);
  float halo = exp(-d * d / 0.20);
  float N = 26.0;
  vec2 g = p * N; vec2 id = floor(g); vec2 f = fract(g);
  float warpTop = mod(id.x + id.y, 2.0);
  float strand = mix(smoothstep(0.34, 0.16, abs(f.y - 0.5)), smoothstep(0.34, 0.16, abs(f.x - 0.5)), warpTop);
  float fiber = 0.85 + 0.15 * sin(mix(f.x, f.y, warpTop) * 90.0 + hash(id) * 6.2831);
  float weave = strand * fiber;
  vec3 col = BG;
  col += TEAL * halo * 0.55;
  col += mix(TEAL, MINT, 0.25) * core * (0.10 + 0.20 * weave);
  col += MINT * core * 0.03;
  float vig = smoothstep(1.2, 0.3, length(vUv - 0.5));
  col = mix(BG * 0.6, col, vig);
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * (2.0 / 255.0);
  col = mix(BG, col, uIntensity);
  gl_FragColor = vec4(col, 1.0);
}
`;
