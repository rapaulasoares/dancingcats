/**
 * The moving sea and the wind in the trees of the map, drawn with WebGL over the still picture. The mask
 * (map-sea-mask.png) says where the water is (red), how near the shore (green) and where the leaves are (blue).
 * The camera numbers repeat those of the 3D scene the map was rendered from, so the waves follow its perspective.
 */
const VERTEX = `
  attribute vec2 pos;
  varying vec2 uv;
  void main() {
    uv = vec2(pos.x * 0.5 + 0.5, 0.5 - pos.y * 0.5);
    gl_Position = vec4(pos, 0.0, 1.0);
  }`;

const FRAGMENT = `
  precision highp float;
  varying vec2 uv;
  uniform sampler2D uBase, uSea;
  uniform float uT, uNight;

  const vec2 MAP = vec2(1312.0, 776.0);
  const float FPX = 1640.0, DIST = 62.0, COS = 0.798636, SEN = 0.601815;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    return noise(p) * 0.55 + noise(p * 2.1 + 7.3) * 0.3 + noise(p * 4.3 + 1.7) * 0.15;
  }
  float wave(vec2 p) {
    float h = sin(dot(p, vec2(0.35, 0.94)) * 1.55 + uT * 1.6 + noise(p * 0.35) * 4.0) * 0.30;
    h += sin(dot(p, vec2(-0.62, 0.78)) * 2.7 + uT * 2.2 + noise(p * 0.6 + 3.0) * 3.0) * 0.17;
    h += (fbm(p * 1.3 + vec2(uT * 0.32, uT * 0.5)) - 0.5) * 0.9;
    return h;
  }
  // how far the wind moves a leaf, in pixels: a slow sway, gusts crossing the map and a tremble
  vec2 wind(vec2 p, float strength) {
    float gust = smoothstep(0.35, 0.75, fbm(p * 0.09 - vec2(uT * 0.42, uT * 0.11)));
    float sway = sin(uT * 1.9 + p.x * 0.75 + p.y * 0.45 + noise(p * 0.5) * 5.0);
    vec2 tremble = vec2(noise(p * 3.1 + uT * 2.6), noise(p * 3.1 - uT * 2.2 + 9.0)) - 0.5;
    return (vec2(sway, sway * 0.28) * (1.1 + gust * 2.6) + tremble * (1.4 + gust * 2.2)) * strength;
  }

  void main() {
    vec2 px = uv * MAP;
    vec3 d = vec3(px.x - MAP.x * 0.5,
                  FPX * COS + (MAP.y * 0.5 - px.y) * SEN,
                  -FPX * SEN + (MAP.y * 0.5 - px.y) * COS);
    float t = -(DIST * SEN) / d.z;
    vec2 world = vec2(d.x * t, -DIST * COS + d.y * t);

    vec3 mask = texture2D(uSea, uv).rgb;
    float water = smoothstep(0.5, 0.95, mask.r);
    float h = wave(world);
    vec2 slope = vec2(wave(world + vec2(0.18, 0.0)) - h, wave(world + vec2(0.0, 0.18)) - h);

    // refraction never pulls pixels of boats, docks or land into the water
    float scale = 1.0 / t;
    vec2 shift = vec2(slope.x, -slope.y * SEN) * scale * 1.1 + vec2(0.0, h * 0.09 * scale);
    vec2 at = uv + shift / MAP * water;
    if (texture2D(uSea, at).r < 0.9) at = uv;
    // trees: take the moved pixel where leaves leave this spot or arrive at it
    vec2 blow = wind(world, 1.0 / (t * 27.0)) / MAP;
    float leaf = max(mask.b, texture2D(uSea, uv + blow).b);
    if (leaf > 0.1) at = uv + blow * leaf;
    vec3 colour = texture2D(uBase, at).rgb;
    colour *= 1.0 + leaf * (noise(world * 2.2 + vec2(-uT * 1.7, uT * 0.6)) - 0.5) * 0.16;

    // dark troughs, crests catching the sky, and bands of foam walking towards the shore
    float crest = smoothstep(0.15, 0.75, h);
    vec3 sea = colour * (1.0 + h * 0.26);
    sea = mix(sea, mix(vec3(0.62, 0.78, 0.82), vec3(0.22, 0.32, 0.55), uNight), crest * crest * 0.22);
    float near = mask.g;
    float pulse = sin(near * 15.0 - uT * 2.0 + fbm(world * 0.7) * 6.0);
    float foam = smoothstep(0.6, 1.0, pulse) * smoothstep(0.4, 0.85, near)
               * smoothstep(0.30, 0.70, fbm(world * 3.2 + vec2(uT * 0.4, -uT * 0.25)));
    sea = mix(sea, mix(vec3(0.90, 0.93, 0.89), vec3(0.34, 0.42, 0.58), uNight), foam * 0.75);

    gl_FragColor = vec4(mix(colour, sea, water), 1.0);
  }`;

/** Sets the effect up on a canvas; returns the function that draws one moment of it, or null without WebGL. */
export function createSea(canvas: HTMLCanvasElement, base: HTMLImageElement, mask: HTMLImageElement, night: boolean) {
  const gl = canvas.getContext('webgl');
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program, 'pos');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

  [base, mask].forEach((image, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    // pictures whose sides are not powers of two need clamping and no mipmaps
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  });
  gl.uniform1i(gl.getUniformLocation(program, 'uBase'), 0);
  gl.uniform1i(gl.getUniformLocation(program, 'uSea'), 1);
  const time = gl.getUniformLocation(program, 'uT');
  gl.uniform1f(gl.getUniformLocation(program, 'uNight'), night ? 1 : 0);

  return {
    draw(seconds: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(time, seconds % 3600);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    release() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
