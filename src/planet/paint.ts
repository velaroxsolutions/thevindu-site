// Puts the dots on the screen, using the graphics card. Nothing else knows how that works.
import { clamp, mix } from './sphere.ts';
import type { Colour, Dot, Scene, Spot } from './scene.ts';

// Two tiny programs that run on the graphics card. The first one places a dot and sets its size.
const PLACE = `
attribute vec3 place; attribute vec4 colour; attribute float hollow;
uniform vec2 screen; uniform float sharpness;
varying vec4 dotColour; varying float dotHollow;
void main() {
  gl_Position = vec4(place.x / screen.x * 2. - 1., 1. - place.y / screen.y * 2., 0., 1.);
  gl_PointSize = (place.z + 1.) * sharpness;
  dotColour = colour; dotHollow = hollow;
}`;
// The second one fills it in: round, with a soft edge, and with a hole when it's hollow.
const FILL = `
precision mediump float;
varying vec4 dotColour; varying float dotHollow;
void main() {
  float out_ = length(gl_PointCoord - .5) * 2.;
  float disc = 1. - smoothstep(.72, 1., out_);
  float ring = disc * smoothstep(.42, .7, out_);
  gl_FragColor = vec4(dotColour.rgb, 1.) * dotColour.a * mix(disc, ring, dotHollow);
}`;

/** Numbers per dot: x, y, size, red, green, blue, alpha, hollow. */
const NUMBERS = 8;
/** How far from the mouse the dots move out of its way, and how far they go. */
const REACH = 64;
const PUSH = 9;

export function createPainter(canvas: HTMLCanvasElement, dots: Dot[]) {
  const gl = canvas.getContext('webgl', { antialias: false });
  const program = gl && createProgram(gl);
  if (!gl || !program) return null;

  const data = new Float32Array(dots.length * NUMBERS);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (const [name, size, start] of [['place', 3, 0], ['colour', 4, 3], ['hollow', 1, 7]] as const) {
    const spot = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(spot);
    gl.vertexAttribPointer(spot, size, gl.FLOAT, false, NUMBERS * 4, start * 4);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  const screen = gl.getUniformLocation(program, 'screen');
  const sharpness = gl.getUniformLocation(program, 'sharpness');

  let sea: Colour, ink: Colour, lift: number;
  const readColours = () => {
    sea = cssColour(canvas, '--sea');
    ink = cssColour(canvas, '--ink');
    lift = ink[0] > 128 ? 0.18 : 0; // colours get a little lighter on a dark page
  };
  readColours();
  document.addEventListener('theme', readColours);

  const mouse = followMouse();
  const sharp = watchSpeed();
  const spot: Spot = { x: 0, y: 0, size: 0, alpha: 0, shade: 0, hollow: 0, tint: [0, 0, 0], strength: 0 };

  return (scene: Scene, seconds: number) => {
    const scale = Math.min(devicePixelRatio || 1, 2) * sharp(seconds);
    const width = Math.round(scene.width * scale), height = Math.round(scene.height * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    mouse.update(scene);

    let seen = 0;
    for (const dot of dots) {
      spot.alpha = 0;
      spot.hollow = 0;
      spot.strength = 0;
      dot(spot, scene);
      if (spot.alpha < 0.01) continue; // behind the planet, or not out yet
      mouse.push(spot);

      const i = seen++ * NUMBERS;
      data[i] = spot.x;
      data[i + 1] = spot.y;
      data[i + 2] = spot.size;
      for (let c = 0; c < 3; c++) {
        const grey = mix(sea[c], ink[c], clamp(spot.shade));
        data[i + 3 + c] = mix(grey, mix(spot.tint[c], 255, lift), spot.strength) / 255;
      }
      data[i + 6] = spot.alpha;
      data[i + 7] = spot.hollow;
    }

    gl.uniform2f(screen, scene.width, scene.height);
    gl.uniform1f(sharpness, scale);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, seen * NUMBERS));
    gl.drawArrays(gl.POINTS, 0, seen);
  };
}

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, PLACE], [gl.FRAGMENT_SHADER, FILL]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  return program;
}

/** What a colour from tokens.css is right now, in light or dark. */
function cssColour(element: HTMLElement, name: string): Colour {
  element.style.color = `var(${name})`;
  const [r, g, b] = getComputedStyle(element).color.match(/[\d.]+/g)!.map(Number);
  return [r, g, b];
}

/** The dots drift out of the mouse's way. */
function followMouse() {
  const at = { x: 0, y: 0 }, goal = { x: 0, y: 0 };
  let here = false, force = 0;
  addEventListener('pointermove', ({ pointerType, clientX, clientY }) => {
    if (pointerType !== 'mouse') return;
    goal.x = clientX;
    goal.y = clientY;
    if (!here) Object.assign(at, goal);
    here = true;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => (here = false));

  return {
    update(scene: Scene) {
      at.x = mix(at.x, goal.x, scene.ease(12));
      at.y = mix(at.y, goal.y, scene.ease(12));
      force = mix(force, here && scene.moving ? PUSH : 0, scene.ease(6));
    },
    push(spot: Spot) {
      if (force < 0.1) return;
      const dx = spot.x - at.x, dy = spot.y - at.y, far = Math.hypot(dx, dy);
      if (far >= REACH || far < 0.01) return;
      const push = (1 - far / REACH) ** 2 * force;
      spot.x += (dx / far) * push;
      spot.y += (dy / far) * push;
    },
  };
}

/** Draws with fewer pixels on a computer that can't keep up, instead of stuttering. */
function watchSpeed() {
  let sharp = 1, frames = 0, total = 0;
  return (seconds: number) => {
    if (sharp === 1 && seconds < 0.4) {
      total += seconds;
      if (++frames === 45) {
        if (total / frames > 0.038) sharp = 0.75;
        frames = total = 0;
      }
    }
    return sharp;
  };
}
