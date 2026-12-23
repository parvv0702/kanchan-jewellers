// The hanging mangalsutra on the home page.
// Built into js/strand.js with: npx esbuild strand.js --bundle --minify --format=esm
import {
  WebGLRenderer, Scene, OrthographicCamera, PMREMGenerator, InstancedMesh, SphereGeometry, TorusGeometry,
  CylinderGeometry, LatheGeometry, PlaneGeometry, BoxGeometry, MeshPhysicalMaterial, MeshBasicMaterial, ShadowMaterial,
  Mesh, Group, Object3D, DirectionalLight, Vector2, Vector3, Color, BackSide, ACESFilmicToneMapping, PCFShadowMap,
} from "three";

const canvas = document.querySelector("#strand");
const hero = canvas.parentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
renderer.toneMapping = ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFShadowMap;

const scene = new Scene();
const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
camera.position.z = 20;

// ---------- Light: a dark red room with the shop's strip lights ----------
function shopLights() {
  const room = new Scene();
  room.add(new Mesh(new BoxGeometry(20, 20, 20), new MeshBasicMaterial({ color: new Color(0.2, 0.05, 0.035), side: BackSide })));
  const strip = (x, y, z, w, h, d, power, tint = [1, 0.95, 0.86]) => {
    const lamp = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: new Color(...tint).multiplyScalar(power) }));
    lamp.position.set(x, y, z);
    room.add(lamp);
  };
  strip(0, 9.5, 2, 14, 0.2, 1.6, 26);
  strip(-9, 3, 5, 0.2, 9, 1.2, 20);
  strip(9, 1, 6, 0.2, 7, 2.4, 11, [1, 0.86, 0.66]);
  strip(-3, 4, 9.6, 3.2, 2.2, 0.2, 13);
  strip(4, -3, 9.6, 5, 0.5, 0.2, 5, [1, 0.8, 0.6]);
  strip(0, -9.6, 3, 12, 0.2, 5, 1.6, [1, 0.35, 0.2]);
  const maker = new PMREMGenerator(renderer);
  const map = maker.fromScene(room, 0.012).texture;
  maker.dispose();
  return map;
}
scene.environment = shopLights();

const sun = new DirectionalLight(0xfff1dc, 1.6);
sun.position.set(-5, 9, 13);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 5;
sun.shadow.bias = -0.0006;
scene.add(sun);

const wall = new Mesh(new PlaneGeometry(80, 60), new ShadowMaterial({ opacity: 0.42, color: 0x2a0004 }));
wall.position.z = -0.62;
wall.receiveShadow = true;
scene.add(wall);

// ---------- Materials ----------
const gold = new MeshPhysicalMaterial({ color: 0xf6b63c, metalness: 1, roughness: 0.2, envMapIntensity: 1.15 });
const brushed = new MeshPhysicalMaterial({ color: 0xe39f2a, metalness: 1, roughness: 0.42, envMapIntensity: 1 });
const onyx = new MeshPhysicalMaterial({ color: 0x050405, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.85 });
const ruby = new MeshPhysicalMaterial({ color: 0xa3001c, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.5 });

// ---------- The strand: small glass beads broken by gold ones ----------
// k = black, g = small gold, G = large gold
const REPEAT = "kkkkkkgGg";
const SIZE = { k: 0.083, g: 0.083, G: 0.148 };
const PER_SIDE = 62;
const kinds = [];
for (let i = 0; i < PER_SIDE; i++) kinds.push(REPEAT[(i + 3) % REPEAT.length]);
const pattern = [...kinds, "P", ...[...kinds].reverse()]; // P = where the pendant hangs
const COUNT = pattern.length;
const MIDDLE = PER_SIDE;
const radius = pattern.map((kind) => (kind === "P" ? 0.5 : SIZE[kind]));
const gap = [];
for (let i = 0; i < COUNT - 1; i++) gap.push(radius[i] + radius[i + 1] + 0.004);
const strandLength = gap.reduce((a, b) => a + b, 0);

const ball = new SphereGeometry(1, 28, 20);
const setOf = (test, material) => {
  const indexes = pattern.map((kind, i) => (test(kind) ? i : -1)).filter((i) => i >= 0);
  const mesh = new InstancedMesh(ball, material, indexes.length);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);
  return { mesh, indexes };
};
const sets = [setOf((k) => k === "k", onyx), setOf((k) => k === "g" || k === "G", gold)];

// ---------- The pendant: two gold vatis on a bar ----------
const pendant = new Group();
const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};
const grains = (parent, count, ring, size, material, z, squash = 1) => {
  const mesh = new InstancedMesh(new SphereGeometry(1, 14, 10), material, count);
  const dot = new Object3D();
  for (let i = 0; i < count; i++) {
    const turn = (i / count) * Math.PI * 2;
    dot.position.set(Math.cos(turn) * ring, Math.sin(turn) * ring, z);
    dot.rotation.z = turn;
    dot.scale.set(size * squash, size, size);
    dot.updateMatrix();
    mesh.setMatrixAt(i, dot.matrix);
  }
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
};

const bar = add(pendant, new CylinderGeometry(0.075, 0.075, 1.02, 28), gold);
bar.rotation.z = Math.PI / 2;
for (let i = -5; i <= 5; i++) {
  const ring = add(pendant, new TorusGeometry(0.083, 0.021, 10, 24), i % 5 ? brushed : gold, i * 0.088, 0, 0);
  ring.rotation.y = Math.PI / 2;
}
for (const side of [-1, 1]) add(pendant, new SphereGeometry(0.125, 28, 20), gold, side * 0.56, 0, 0);

function vati(x, tilt) {
  const hinge = new Group();
  hinge.position.set(x, -0.03, 0.02);
  const cup = new Group();
  cup.position.y = -0.98;
  // dome, turned on a lathe, facing the viewer
  const line = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const r = 0.7 * t;
    line.push(new Vector2(Math.max(r, 0.0001), 0.36 * Math.sqrt(1 - t * t * 0.985)));
  }
  line.push(new Vector2(0.75, 0.02), new Vector2(0.77, -0.05), new Vector2(0.7, -0.08), new Vector2(0.0001, -0.08));
  const dome = add(cup, new LatheGeometry(line, 72), brushed);
  dome.rotation.x = Math.PI / 2;
  add(cup, new TorusGeometry(0.735, 0.034, 14, 80), gold, 0, 0, 0.03);
  grains(cup, 44, 0.655, 0.036, gold, 0.135);
  grains(cup, 16, 0.475, 0.062, gold, 0.265, 2);
  grains(cup, 16, 0.335, 0.03, gold, 0.325);
  grains(cup, 10, 0.225, 0.05, gold, 0.345, 1.7);
  add(cup, new SphereGeometry(0.125, 28, 20), ruby, 0, 0, 0.35);
  grains(cup, 40, 0.8, 0.044, gold, -0.01);
  // loop to the bar
  const loop = add(cup, new TorusGeometry(0.115, 0.032, 14, 36), gold, 0, 0.9, 0);
  loop.rotation.y = 0.5;
  hinge.add(cup);
  hinge.rotation.z = tilt;
  pendant.add(hinge);
  return hinge;
}
const VATI = 0.84;
const cups = [vati(-0.42, 0), vati(0.42, 0)];
cups.forEach((hinge, i) => { hinge.children[0].scale.setScalar(VATI); hinge.children[0].position.y = -0.8; hinge.children[0].position.x = i ? 0.27 : -0.27; });
scene.add(pendant);

// ---------- Movement ----------
const now = Array.from({ length: COUNT }, () => new Vector3());
const was = Array.from({ length: COUNT }, () => new Vector3());
const ends = [new Vector3(), new Vector3()];
let maxRatio = 2;
let unit = 1; // world height of the canvas
let halfWide = 1;
let scale = 1;

function layout() {
  const { clientWidth: w, clientHeight: h } = canvas;
  if (!w || !h) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio, maxRatio));
  renderer.setSize(w, h, false);
  // the strand always reaches the same share of the first screen
  const phone = w < 760;
  unit = phone ? 11.2 : 10.6;
  halfWide = (unit * w) / h / 2;
  camera.left = -halfWide; camera.right = halfWide;
  camera.top = 0; camera.bottom = -unit;
  camera.updateProjectionMatrix();
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -14, near: 1, far: 40 });
  sun.target.position.set(0, -unit / 2, 0);
  sun.position.set(-5, -unit / 2 + 9, 13);
  scene.add(sun.target);
  // keep clear of the menu on both sides
  const spread = phone ? halfWide * 0.66 : Math.min(4.2, Math.max(2.5, ((w / 2 - 445) * unit) / h));
  // choose how far above the screen the ends sit, so the pendant lands at the right height
  const reach = phone ? 5.6 : 6.5;
  const drop = Math.sqrt(Math.max((strandLength / 2) ** 2 - spread ** 2, 0.1));
  ends[0].set(-spread, drop - reach, 0);
  ends[1].set(spread, drop - reach, 0);
  settle();
}

function settle() {
  for (let i = 0; i < COUNT; i++) {
    const t = i / (COUNT - 1);
    now[i].set(ends[0].x + (ends[1].x - ends[0].x) * t, ends[0].y - Math.sin(Math.PI * t) * strandLength * 0.36, 0);
    was[i].copy(now[i]);
  }
  for (let i = 0; i < 700; i++) step(0.94);
}

const pointer = { x: 0, y: 0, px: 0, py: 0, on: false, grab: -1 };
const push = new Vector3();
function step(keep = 0.988) {
  for (let i = 1; i < COUNT - 1; i++) {
    const p = now[i];
    const old = was[i];
    const vx = (p.x - old.x) * keep;
    const vy = (p.y - old.y) * keep;
    old.copy(p);
    p.x += vx;
    p.y += vy - 0.0032;
  }
  for (let pass = 0; pass < 34; pass++) {
    now[0].copy(ends[0]);
    now[COUNT - 1].copy(ends[1]);
    if (pointer.grab >= 0) { now[pointer.grab].x = pointer.x; now[pointer.grab].y = pointer.y; }
    for (let i = 0; i < COUNT - 1; i++) {
      const a = now[i];
      const b = now[i + 1];
      push.subVectors(b, a);
      const long = push.length() || 1e-6;
      const off = (long - gap[i]) / long;
      // the pendant is heavy, so its bead gives way less
      const wa = i === MIDDLE ? 0.06 : i === 0 ? 0 : 1;
      const wb = i + 1 === MIDDLE ? 0.06 : i + 1 === COUNT - 1 ? 0 : 1;
      const sum = wa + wb || 1;
      a.addScaledVector(push, (off * wa) / sum);
      b.addScaledVector(push, (-off * wb) / sum);
    }
  }
}

const place = new Object3D();
let swing = [0, 0];
let swingSpeed = [0, 0];
let lastX = 0;
let lastSpeed = 0;
function draw() {
  for (const { mesh, indexes } of sets) {
    indexes.forEach((i, n) => {
      place.position.copy(now[i]);
      place.scale.setScalar(radius[i]);
      place.updateMatrix();
      mesh.setMatrixAt(n, place.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }
  const a = now[MIDDLE - 1];
  const b = now[MIDDLE + 1];
  pendant.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, 0.06);
  pendant.rotation.z = Math.atan2(b.y - a.y, b.x - a.x);
  // each vati swings on its own ring
  const speed = pendant.position.x - lastX;
  const jolt = speed - lastSpeed;
  lastX = pendant.position.x;
  lastSpeed = speed;
  cups.forEach((hinge, i) => {
    const rest = -pendant.rotation.z * 0.8;
    swingSpeed[i] += (rest - swing[i]) * (i ? 0.021 : 0.018) - Math.max(-0.05, Math.min(0.05, jolt * 0.35));
    swingSpeed[i] *= 0.965;
    swing[i] = Math.max(-0.6, Math.min(0.6, swing[i] + swingSpeed[i]));
    hinge.rotation.z = swing[i];
    hinge.rotation.y = swing[i] * 0.5 + (pointer.lean || 0);
  });
  renderer.render(scene, camera);
}

// ---------- Pointer ----------
const toWorld = (event) => {
  const box = canvas.getBoundingClientRect();
  return [((event.clientX - box.left) / box.width - 0.5) * 2 * halfWide, -((event.clientY - box.top) / box.height) * unit];
};
const nearest = (x, y) => {
  let best = -1;
  let far = 0.75;
  now.forEach((p, i) => {
    const d = i === MIDDLE ? Math.max(0, Math.hypot(p.x - x, p.y - 0.8 - y) - 0.8) : Math.hypot(p.x - x, p.y - y);
    if (d < far && i > 2 && i < COUNT - 3) { far = d; best = i; }
  });
  return best;
};
let target = [0, 0];
hero.addEventListener("pointermove", (event) => {
  const [x, y] = toWorld(event);
  const dx = x - (pointer.hx ?? x);
  const dy = y - (pointer.hy ?? y);
  pointer.hx = x; pointer.hy = y;
  target = [x, y];
  if (calm) return;
  if (pointer.grab < 0) {
    // a passing hand brushes the beads
    for (let i = 2; i < COUNT - 2; i++) {
      const d = Math.hypot(now[i].x - x, now[i].y - (i === MIDDLE ? 0.8 : 0) - y);
      const near = i === MIDDLE ? 1.2 : 0.7;
      if (d < near) {
        const force = (1 - d / near) * (i === MIDDLE ? 0.05 : 0.16);
        was[i].x -= Math.max(-0.6, Math.min(0.6, dx)) * force;
        was[i].y -= Math.max(-0.6, Math.min(0.6, dy)) * force;
      }
    }
    hero.style.cursor = event.pointerType === "mouse" && !event.target.closest("a, button") && nearest(x, y) >= 0 ? "grab" : "";
  }
  wake();
});
hero.addEventListener("pointerdown", (event) => {
  if (calm || event.target.closest("a, button")) return;
  const [x, y] = toWorld(event);
  pointer.grab = event.pointerType === "touch" ? -1 : nearest(x, y);
  if (pointer.grab < 0) return;
  event.preventDefault();
  [pointer.x, pointer.y] = [now[pointer.grab].x, now[pointer.grab].y];
  target = [x, y];
  hero.setPointerCapture(event.pointerId);
  hero.style.cursor = "grabbing";
  wake();
});
const release = () => { pointer.grab = -1; hero.style.cursor = ""; };
hero.addEventListener("pointerup", release);
hero.addEventListener("pointercancel", release);

// scrolling the page tugs the strand
let lastScroll = scrollY;
addEventListener("scroll", () => {
  const moved = Math.max(-60, Math.min(60, scrollY - lastScroll));
  lastScroll = scrollY;
  if (calm || !seen) return;
  for (let i = 1; i < COUNT - 1; i++) {
    const t = Math.sin((Math.PI * i) / COUNT);
    was[i].x -= moved * 0.00045 * t * (i % 2 ? 1 : 0.8);
    was[i].y -= moved * 0.0006 * t;
  }
  wake();
}, { passive: true });

// ---------- Clock: runs only while something moves and the strand is on screen ----------
let running = false;
let seen = true;
let quiet = 0;
let before = 0;
let owed = 0;
// a slow computer gets a lighter picture, then a still one
let slow = 0;
let level = 0;
function watchSpeed(gap) {
  slow = gap > 45 && gap < 1000 ? slow + 1 : Math.max(0, slow - 1);
  if (slow < 14) return;
  slow = 0;
  level++;
  if (level === 1) layoutQuality(1, 1024);
  else if (level === 2) { seen = false; still = true; for (let i = 0; i < 900; i++) step(0.94); swing = [0, 0]; }
}
let still = false;
function layoutQuality(ratio, shadow) {
  maxRatio = ratio;
  renderer.setPixelRatio(Math.min(devicePixelRatio, maxRatio));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  sun.shadow.mapSize.set(shadow, shadow);
  sun.shadow.map?.dispose();
  sun.shadow.map = null;
}
function frame(time) {
  if (!running) return;
  watchSpeed(time - before);
  owed = Math.min(owed + (time - before), 50);
  before = time;
  while (owed >= 1000 / 120) {
    if (pointer.grab >= 0) {
      pointer.x += (target[0] - pointer.x) * 0.16;
      pointer.y += (target[1] - pointer.y) * 0.16;
    }
    step(0.9925);
    owed -= 1000 / 120;
  }
  draw();
  let motion = 0;
  for (let i = 1; i < COUNT - 1; i += 4) motion = Math.max(motion, now[i].distanceTo(was[i]));
  motion = Math.max(motion, Math.abs(swingSpeed[0]) * 0.5, Math.abs(swingSpeed[1]) * 0.5);
  quiet = motion < 0.0004 && pointer.grab < 0 ? quiet + 1 : 0;
  if (quiet > 40 || !seen) { running = false; return; }
  requestAnimationFrame(frame);
}
function wake() {
  quiet = 0;
  if (running || !seen || still) return;
  running = true;
  before = performance.now();
  owed = 0;
  requestAnimationFrame(frame);
}
new IntersectionObserver(([entry]) => { seen = entry.isIntersecting && !still; if (seen && !calm) wake(); }).observe(canvas);
new ResizeObserver(() => { layout(); draw(); if (!calm) wake(); }).observe(canvas);

layout();
if (!calm) {
  // arrives as if it has just been hung up
  for (let i = 1; i < COUNT - 1; i++) {
    const t = Math.sin((Math.PI * i) / COUNT);
    was[i].x -= 0.05 * t;
  }
}
draw();
hero.classList.add("strand-ready");
wake();
