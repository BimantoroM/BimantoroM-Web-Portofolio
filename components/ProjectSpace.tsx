"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { categories, projects, type Project } from "@/data/site";

// Card size in world units, and texture resolution in pixels per unit
const CARD_W = 2.6;
const CARD_H = 1.65;
const CARD_R = 0.17;
const CARD_D = 0.1;
const PX = 400;

const colorOf = (id: string) =>
  categories.find((c) => c.id === id)?.color ?? "#e0489f";
const labelOf = (id: string) => categories.find((c) => c.id === id)?.label ?? "";

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexA(hex: string, a: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

function roundedRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function roundRectPath(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function wrapText(
  c: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  maxLines: number
) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (c.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (c.measureText(`${last}…`).width > maxW && last.length > 1) {
    last = last.slice(0, -1);
  }
  kept[maxLines - 1] = `${last.trimEnd()}…`;
  return kept;
}

// Paints one project onto a canvas that becomes the front face of its card.
// Type is kept large and the content short, because the card is small on screen.
function drawCard(p: Project, anisotropy: number) {
  const W = CARD_W * PX;
  const H = CARD_H * PX;
  const r = CARD_R * PX;
  const pad = 64;
  const avail = W - pad * 2;
  const color = colorOf(p.category);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d")!;

  // glass body
  roundRectPath(c, 0, 0, W, H, r);
  const body = c.createLinearGradient(0, 0, W, H);
  body.addColorStop(0, "rgba(32, 47, 53, 0.95)");
  body.addColorStop(1, "rgba(15, 24, 28, 0.92)");
  c.fillStyle = body;
  c.fill();

  // colour glow and gloss streak
  c.save();
  roundRectPath(c, 0, 0, W, H, r);
  c.clip();
  const glow = c.createRadialGradient(W * 0.95, H * 0.05, 0, W * 0.95, H * 0.05, W * 0.7);
  glow.addColorStop(0, hexA(color, 0.3));
  glow.addColorStop(1, hexA(color, 0));
  c.fillStyle = glow;
  c.fillRect(0, 0, W, H);
  const gloss = c.createLinearGradient(0, 0, W * 0.8, H);
  gloss.addColorStop(0, "rgba(255, 255, 255, 0.16)");
  gloss.addColorStop(0.3, "rgba(255, 255, 255, 0.03)");
  gloss.addColorStop(0.31, "rgba(255, 255, 255, 0)");
  gloss.addColorStop(1, "rgba(255, 255, 255, 0)");
  c.fillStyle = gloss;
  c.fillRect(0, 0, W, H);
  c.restore();

  roundRectPath(c, 2, 2, W - 4, H - 4, r - 2);
  c.strokeStyle = "rgba(255, 255, 255, 0.18)";
  c.lineWidth = 3;
  c.stroke();

  c.textBaseline = "alphabetic";
  c.textAlign = "left";

  // category label
  c.fillStyle = color;
  c.beginPath();
  c.arc(pad + 11, pad + 18, 11, 0, Math.PI * 2);
  c.fill();
  c.font = '500 32px "JetBrains Mono"';
  c.fillStyle = "#b4c4c6";
  c.fillText(labelOf(p.category).toUpperCase(), pad + 36, pad + 29);

  // title: as large as fits on one line, otherwise two lines
  let size = 132;
  c.font = `700 ${size}px "Barlow Condensed"`;
  while (size > 104 && c.measureText(p.title).width > avail) {
    size -= 4;
    c.font = `700 ${size}px "Barlow Condensed"`;
  }
  const titleLines = wrapText(c, p.title, avail, 2);
  c.fillStyle = "#f2f7f6";
  let y = pad + 29 + 28 + size * 0.8;
  titleLines.forEach((line, i) => c.fillText(line, pad, y + i * size * 0.94));
  y += (titleLines.length - 1) * size * 0.94;

  // tagline
  c.font = '400 46px "Inter"';
  c.fillStyle = "#b4c4c6";
  wrapText(c, p.tagline, avail, 2).forEach((line, i) => {
    c.fillText(line, pad, y + 70 + i * 58);
  });

  // key figure, bottom left
  const small = p.figure.value.length > 6;
  c.fillStyle = color;
  c.font = `600 ${small ? 56 : 84}px "JetBrains Mono"`;
  c.fillText(p.figure.value, pad, H - pad - 38);
  c.font = '400 30px "JetBrains Mono"';
  c.fillStyle = "#b4c4c6";
  c.fillText(p.figure.label, pad, H - pad);

  // open hint, bottom right
  c.textAlign = "right";
  c.font = '500 30px "JetBrains Mono"';
  c.fillStyle = "#f2f7f6";
  c.fillText("OPEN \u2197", W - pad, H - pad);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  // the extruded cap uses shape coordinates as UVs, so map them back to 0..1
  tex.repeat.set(1 / CARD_W, 1 / CARD_H);
  tex.offset.set(0.5, 0.5);
  tex.needsUpdate = true;
  return tex;
}

type Sim = {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  home: THREE.Vector3;
  baseZ: number;
  phase: number;
  rotX: number;
  rotY: number;
  scale: number;
  opacity: number;
  hover: number;
};

// Where a card sits on screen, so the popup can flip out of it
export type CardOrigin = {
  left: number;
  top: number;
  width: number;
  height: number;
  radius: number;
  kind: "space" | "grid";
};

type SceneProps = {
  activeSlugs: string[];
  resetKey: number;
  hiddenSlug?: string | null;
  onOpen: (p: Project, origin: CardOrigin) => void;
};

function Scene({ activeSlugs, resetKey, hiddenSlug, onOpen }: SceneProps) {
  const { camera, gl, viewport } = useThree();

  const groups = useRef<(THREE.Group | null)[]>([]);
  const sims = useRef<Sim[]>([]);
  const drag = useRef<{
    i: number;
    offset: THREE.Vector2;
    startX: number;
    startY: number;
    moved: number;
  } | null>(null);
  const hovered = useRef(-1);
  const ndc = useRef(new THREE.Vector2(9, 9));
  const homing = useRef(0);
  const [ready, setReady] = useState(false);

  const activeRef = useRef<Set<string>>(new Set(activeSlugs));
  activeRef.current = new Set(activeSlugs);
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;
  const hiddenRef = useRef<string | null>(hiddenSlug ?? null);
  hiddenRef.current = hiddenSlug ?? null;

  const reduced = useMemo(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    []
  );

  const geometry = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundedRectShape(CARD_W, CARD_H, CARD_R), {
      depth: CARD_D,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
      curveSegments: 12,
    });
    g.translate(0, 0, -CARD_D / 2);
    return g;
  }, []);

  const materials = useMemo(
    () =>
      projects.map(() => ({
        front: new THREE.MeshBasicMaterial({
          transparent: true,
          toneMapped: false,
        }),
        side: new THREE.MeshStandardMaterial({
          color: "#244447",
          roughness: 0.3,
          metalness: 0.35,
          transparent: true,
        }),
      })),
    []
  );

  // paint the card faces once the fonts are available
  useEffect(() => {
    let alive = true;
    const textures: THREE.Texture[] = [];
    (async () => {
      try {
        await Promise.all([
          document.fonts.load('700 60px "Barlow Condensed"'),
          document.fonts.load('400 30px "Inter"'),
          document.fonts.load('500 24px "JetBrains Mono"'),
          document.fonts.load('600 56px "JetBrains Mono"'),
        ]);
      } catch {
        /* fall back to whatever is loaded */
      }
      if (!alive) return;
      const aniso = gl.capabilities.getMaxAnisotropy();
      projects.forEach((p, i) => {
        const tex = drawCard(p, aniso);
        textures.push(tex);
        materials[i].front.map = tex;
        materials[i].front.needsUpdate = true;
      });
      setReady(true);
    })();
    return () => {
      alive = false;
      textures.forEach((t) => t.dispose());
    };
  }, [gl, materials]);

  // choose the grid that lets the cards be as large as the space allows
  const layout = useMemo(() => {
    const vw = viewport.width;
    const vh = viewport.height;
    const n = projects.length;
    let best = { cols: 3, rows: 4, s: 0 };
    for (let cols = 2; cols <= 6; cols++) {
      const rows = Math.ceil(n / cols);
      const s = Math.min(
        1.4,
        (vw * 0.94) / (cols * CARD_W * 1.06),
        (vh * 0.92) / (rows * CARD_H * 1.1)
      );
      if (s > best.s) best = { cols, rows, s };
    }
    const rand = mulberry32(11);
    const cellW = (vw * 0.94) / best.cols;
    const cellH = (vh * 0.92) / best.rows;
    const homes = projects.map((_, i) => {
      const col = i % best.cols;
      const row = Math.floor(i / best.cols);
      const slackX = Math.max(0, cellW - CARD_W * best.s);
      const slackY = Math.max(0, cellH - CARD_H * best.s);
      return new THREE.Vector3(
        (col - (best.cols - 1) / 2) * cellW + (rand() - 0.5) * slackX * 0.5,
        ((best.rows - 1) / 2 - row) * cellH + (rand() - 0.5) * slackY * 0.5,
        (rand() - 0.5) * 0.9
      );
    });
    return { ...best, homes };
  }, [viewport.width, viewport.height]);

  useEffect(() => {
    const rand = mulberry32(5);
    sims.current = layout.homes.map((home) => ({
      pos: home.clone(),
      vel: new THREE.Vector3(),
      home: home.clone(),
      baseZ: home.z,
      phase: rand() * Math.PI * 2,
      rotX: 0,
      rotY: 0,
      scale: layout.s,
      opacity: 1,
      hover: 0,
    }));
  }, [layout]);

  // "Reset" button: springs every card back to where it started
  useEffect(() => {
    if (resetKey > 0) homing.current = 2.5;
  }, [resetKey]);

  // pointer tracking and drag release live on window so a drag can leave the canvas
  useEffect(() => {
    const el = gl.domElement;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ndc.current.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1
      );
      const d = drag.current;
      if (d) {
        d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.startX, e.clientY - d.startY));
      }
    };
    // screen rectangle of a card, projected through the camera
    const v = new THREE.Vector3();
    const originOf = (i: number): CardOrigin | null => {
      const g = groups.current[i];
      if (!g) return null;
      const r = el.getBoundingClientRect();
      const hw = (CARD_W * g.scale.x) / 2;
      const hh = (CARD_H * g.scale.x) / 2;
      const at = (x: number, y: number) => {
        v.set(x, y, g.position.z).project(camera);
        return {
          x: r.left + ((v.x + 1) / 2) * r.width,
          y: r.top + ((1 - v.y) / 2) * r.height,
        };
      };
      const tl = at(g.position.x - hw, g.position.y + hh);
      const br = at(g.position.x + hw, g.position.y - hh);
      const width = br.x - tl.x;
      return {
        left: tl.x,
        top: tl.y,
        width,
        height: br.y - tl.y,
        radius: (CARD_R / CARD_W) * width,
        kind: "space",
      };
    };
    const onUp = (cancelled: boolean) => {
      const d = drag.current;
      if (!d) return;
      drag.current = null;
      if (cancelled || d.moved >= 6) return;
      const origin = originOf(d.i);
      if (origin) onOpenRef.current(projects[d.i], origin);
    };
    const up = () => onUp(false);
    const cancel = () => onUp(true);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  }, [gl, camera]);

  const ray = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const sm = sims.current;
    if (sm.length !== projects.length) return;
    const dt = Math.min(delta, 1 / 30);
    const t = state.clock.elapsedTime;
    const s = layout.s;
    const n = sm.length;
    const d = drag.current;

    const halfW = viewport.width / 2 - (CARD_W * s) / 2 - 0.05;
    const halfH = viewport.height / 2 - (CARD_H * s) / 2 - 0.05;

    // ray under the pointer, used to find where it touches a given depth
    ray.set(ndc.current.x, ndc.current.y, 0.5).unproject(camera).sub(camera.position).normalize();
    const hitAt = (z: number) => {
      const k = (z - camera.position.z) / ray.z;
      return tmp.copy(camera.position).addScaledVector(ray, k);
    };

    // the card in hand follows the pointer and is lifted towards the viewer
    if (d) {
      const S = sm[d.i];
      const hit = hitAt(S.pos.z);
      const k = 1 - Math.exp(-dt * 28);
      const ox = S.pos.x;
      const oy = S.pos.y;
      S.pos.x += (hit.x - d.offset.x - S.pos.x) * k;
      S.pos.y += (hit.y - d.offset.y - S.pos.y) * k;
      S.pos.z = THREE.MathUtils.damp(S.pos.z, 1.1, 8, dt);
      const kv = 1 - Math.exp(-dt * 15);
      S.vel.x += ((S.pos.x - ox) / dt - S.vel.x) * kv;
      S.vel.y += ((S.pos.y - oy) / dt - S.vel.y) * kv;
    }

    // everyone else: inertia, friction and (after Reset) a spring back home
    let farthest = 0;
    for (let i = 0; i < n; i++) {
      if (d && d.i === i) continue;
      const S = sm[i];
      if (homing.current > 0) {
        S.vel.x += (S.home.x - S.pos.x) * 22 * dt;
        S.vel.y += (S.home.y - S.pos.y) * 22 * dt;
        farthest = Math.max(farthest, Math.hypot(S.home.x - S.pos.x, S.home.y - S.pos.y));
      }
      const damping = Math.exp(-dt * (homing.current > 0 ? 5 : 2.4));
      S.vel.x *= damping;
      S.vel.y *= damping;
      S.pos.x += S.vel.x * dt;
      S.pos.y += S.vel.y * dt;
      S.pos.z += (S.baseZ - S.pos.z) * (1 - Math.exp(-dt * 6));
    }
    if (homing.current > 0) {
      homing.current -= dt;
      if (farthest < 0.03) homing.current = 0;
    }

    // keep visible cards from sitting on top of each other
    const w = CARD_W * s * 1.03;
    const h = CARD_H * s * 1.03;
    for (let a = 0; a < n; a++) {
      for (let b = a + 1; b < n; b++) {
        if (!activeRef.current.has(projects[a].slug)) continue;
        if (!activeRef.current.has(projects[b].slug)) continue;
        const A = sm[a];
        const B = sm[b];
        const dx = B.pos.x - A.pos.x;
        const dy = B.pos.y - A.pos.y;
        const ox = w - Math.abs(dx);
        const oy = h - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        const aHeld = d?.i === a;
        const bHeld = d?.i === b;
        const along = ox < oy;
        const amount = (along ? ox : oy) * 0.35;
        const dir = (along ? dx : dy) >= 0 ? 1 : -1;
        const moveA = aHeld ? 0 : bHeld ? 2 : 1;
        const moveB = bHeld ? 0 : aHeld ? 2 : 1;
        if (along) {
          A.pos.x -= dir * amount * moveA;
          B.pos.x += dir * amount * moveB;
        } else {
          A.pos.y -= dir * amount * moveA;
          B.pos.y += dir * amount * moveB;
        }
      }
    }

    // walls of the space
    for (let i = 0; i < n; i++) {
      const S = sm[i];
      if (S.pos.x > halfW) { S.pos.x = halfW; S.vel.x *= -0.45; }
      if (S.pos.x < -halfW) { S.pos.x = -halfW; S.vel.x *= -0.45; }
      if (S.pos.y > halfH) { S.pos.y = halfH; S.vel.y *= -0.45; }
      if (S.pos.y < -halfH) { S.pos.y = -halfH; S.vel.y *= -0.45; }
    }

    // write the result to the meshes
    for (let i = 0; i < n; i++) {
      const g = groups.current[i];
      if (!g) continue;
      const S = sm[i];
      const isActive = activeRef.current.has(projects[i].slug);
      const held = d?.i === i;
      const hov = hovered.current === i && isActive;

      S.hover = THREE.MathUtils.damp(S.hover, hov || held ? 1 : 0, 10, dt);

      let tx = 0;
      let ty = 0;
      if (hov && !held) {
        const hit = hitAt(S.pos.z);
        const nx = THREE.MathUtils.clamp((hit.x - S.pos.x) / ((CARD_W * s) / 2), -1, 1);
        const ny = THREE.MathUtils.clamp((hit.y - S.pos.y) / ((CARD_H * s) / 2), -1, 1);
        ty += nx * 0.28;
        tx += -ny * 0.22;
      }
      tx += THREE.MathUtils.clamp(-S.vel.y * 0.05, -0.4, 0.4);
      ty += THREE.MathUtils.clamp(S.vel.x * 0.05, -0.4, 0.4);
      if (!reduced) {
        tx += Math.sin(t * 0.6 + S.phase) * 0.03;
        ty += Math.cos(t * 0.5 + S.phase) * 0.04;
      }
      S.rotX = THREE.MathUtils.damp(S.rotX, tx, 8, dt);
      S.rotY = THREE.MathUtils.damp(S.rotY, ty, 8, dt);

      const bob = reduced ? 0 : Math.sin(t * 0.8 + S.phase) * 0.04;
      g.position.set(S.pos.x, S.pos.y + bob, S.pos.z + S.hover * 0.35);
      g.rotation.set(S.rotX, S.rotY, 0);

      S.scale = THREE.MathUtils.damp(
        S.scale,
        isActive ? s * (1 + S.hover * 0.05) : s * 0.85,
        8,
        dt
      );
      g.scale.setScalar(S.scale);

      // the card that is flipping open is hidden, its popup stands in for it
      if (hiddenRef.current === projects[i].slug) {
        S.opacity = 0;
      } else {
        S.opacity = THREE.MathUtils.damp(S.opacity, isActive ? 1 : 0.16, 8, dt);
      }
      materials[i].front.opacity = S.opacity;
      materials[i].side.opacity = S.opacity;
    }

    gl.domElement.style.cursor = d
      ? "grabbing"
      : hovered.current >= 0 && activeRef.current.has(projects[hovered.current].slug)
        ? "grab"
        : "default";
  });

  const onDown = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    const S = sims.current[i];
    if (!S || !activeRef.current.has(projects[i].slug)) return;
    e.stopPropagation();
    const o = e.ray.origin;
    const dir = e.ray.direction;
    const k = (S.pos.z - o.z) / dir.z;
    drag.current = {
      i,
      offset: new THREE.Vector2(o.x + dir.x * k - S.pos.x, o.y + dir.y * k - S.pos.y),
      startX: e.nativeEvent.clientX,
      startY: e.nativeEvent.clientY,
      moved: 0,
    };
    S.vel.set(0, 0, 0);
    homing.current = 0;
  };

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 6]} intensity={1.6} />
      <pointLight position={[-6, -3, 4]} intensity={60} color="#e0489f" />
      <pointLight position={[6, 3, 3]} intensity={40} color="#3fb8a8" />

      {projects.map((p, i) => (
        <group
          key={p.slug}
          visible={ready}
          ref={(el) => {
            groups.current[i] = el;
          }}
          onPointerDown={onDown(i)}
          onPointerOver={(e) => {
            e.stopPropagation();
            hovered.current = i;
          }}
          onPointerOut={() => {
            if (hovered.current === i) hovered.current = -1;
          }}
        >
          <mesh
            geometry={geometry}
            material={[materials[i].front, materials[i].side]}
          />
        </group>
      ))}
    </>
  );
}

export default function ProjectSpace(props: SceneProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0" style={{ touchAction: "pan-y" }}>
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 12], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Scene {...props} />
      </Canvas>
    </div>
  );
}
