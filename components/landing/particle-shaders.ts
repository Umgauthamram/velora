export const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uFormProgress;
  uniform float uScrollProgress;
  uniform vec2 uPointer;
  uniform float uPixelRatio;

  attribute vec3 aScatterPos;
  attribute vec3 aTargetPos;
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float ease = smoothstep(0.0, 1.0, clamp(uFormProgress, 0.0, 1.0));
    vec3 pos = mix(aScatterPos, aTargetPos, ease);

    // Subtle breathing cycle (1.5% - 3%)
    float breath = 1.0 + 0.024 * sin(uTime * 0.85 + aSeed * 3.14159);
    pos *= breath;

    // Gentle latitude currents
    float swirlAngle = 0.06 * sin(uTime * 0.45 + pos.y * 1.4 + aSeed * 6.2831);
    float cs = cos(swirlAngle);
    float sn = sin(swirlAngle);
    pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;

    // Scroll transformation: loosen into a calm wave as user scrolls past
    float wave = clamp(uScrollProgress, 0.0, 1.0);
    pos.x += wave * 1.15 * sin(pos.y * 2.2 + uTime * 0.7);
    pos.z += wave * 0.85 * cos(pos.x * 1.8 + aSeed * 4.0);
    pos.y += wave * 0.35 * sin(aSeed * 6.28 + uTime * 0.5);

    // Subtle pointer displacement (3% - 6%)
    pos.x += uPointer.x * 0.14 * (0.5 + aSeed);
    pos.y += uPointer.y * 0.14 * (0.5 + aSeed);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depth = clamp((-mvPosition.z - 1.5) / 5.5, 0.0, 1.0);
    gl_PointSize = aSize * uPixelRatio * (2.6 / max(1.2, -mvPosition.z));

    vColor = aColor;
    vAlpha = mix(0.95, 0.22, depth) * (1.0 - wave * 0.55) * (0.35 + 0.65 * ease);
  }
`;

export const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);
    if (dist > 0.5) discard;

    float soft = smoothstep(0.5, 0.05, dist);
    gl_FragColor = vec4(vColor, soft * vAlpha);
  }
`;
