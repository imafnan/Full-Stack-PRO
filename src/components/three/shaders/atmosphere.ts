export const atmosphereVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const atmosphereFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    vec2 pointer = uPointer * 0.5 + 0.5;
    float dist = length(uv - pointer);

    vec3 baseBlack = vec3(0.031, 0.031, 0.035);
    vec3 deepNavy = vec3(0.024, 0.082, 0.180);
    vec3 brandPurple = vec3(0.502, 0.110, 1.000);

    float wave = sin(uv.x * 4.0 + uTime * 0.35) * cos(uv.y * 3.0 - uTime * 0.25) * 0.5 + 0.5;
    vec3 col = mix(baseBlack, deepNavy, wave * 0.45);
    float glow = exp(-dist * 3.4) * 0.32;
    col += brandPurple * glow;

    gl_FragColor = vec4(col, 1.0);
  }
`;
