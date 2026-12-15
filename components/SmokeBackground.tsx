"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Flowing contour lines drawn from a warped noise field.
// The pointer bends the field, so the lines swirl and stretch around it.
const fragmentShader = /* glsl */ `
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  uniform vec2 uVel;
  uniform float uMouseOn;
  uniform vec3 uTint;
  uniform float uTintMix;
  uniform float uFade;
  uniform float uScroll;
  uniform float uScrollVel;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = m * p;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = uRes.x / uRes.y;
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 2.2;
    // scrolling only nudges the field, slowly
    p += vec2(uScroll * 0.04, uScroll * 0.14);
    float t = uTime * 0.09;

    // Infinity: the cursor holds a bubble that nothing can enter. Lines flow
    // around it like water around a stone, and the bubble itself stays empty.
    vec2 m = (uv - uMouse) * vec2(aspect, 1.0);
    float r = length(m);
    float on = uMouseOn;
    float rIn = 0.06 * on;                 // radius of the empty bubble
    float rOut = 0.09 + 0.16 * on;         // how far the bending reaches
    float push = rIn * (1.0 - smoothstep(rIn, rOut, r));
    // sample the field closer to the cursor, which moves its lines outward
    p -= (m / max(r, 0.0001)) * push * 2.2;

    vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
    float warp = 2.6 + abs(uScrollVel) * 0.2;
    float f = fbm(p + warp * q + t * 0.5);

    // contour lines
    // lines travel along the field forever, and ripple outward around the cursor
    float v = f * 24.0 - uTime * 0.35;
    float g = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 0.0001);
    float line = 1.0 - smoothstep(0.7, 1.8, g);

    // leave some areas empty, like smoke thinning out
    float mask = smoothstep(0.22, 0.5, fbm(p * 0.55 + vec2(3.1, -t * 0.6)));

    // keep the text side calmer on wide screens
    float side = mix(0.6, 1.0, smoothstep(0.05, 0.75, uv.x));
    side = mix(1.0, side, step(1.2, aspect));

    float alpha = line * mask * side * mix(0.38, 0.9, uFade);
    alpha *= 1.0 + min(abs(uScrollVel), 1.0) * 0.05;

    // keep the bubble itself empty, with no drawn border
    float bubble = mix(1.0, smoothstep(rIn * 0.9, rIn * 1.15 + 0.0001, r), smoothstep(0.0, 0.05, on));
    alpha *= bubble;

    vec3 base = vec3(0.78, 0.90, 0.88);
    vec3 col = mix(base, uTint, uTintMix);

    gl_FragColor = vec4(col, alpha);
  }
`;

const hex = (h: string) => {
  const n = parseInt(h.replace("#", ""), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

// Overall pace of the background. 1 is the original speed.
const SPEED = 0.42;

type Pointer = { x: number; y: number; on: boolean; over: boolean };

function Smoke({ reduced }: { reduced: boolean }) {
  const pointer = useRef<Pointer>({ x: 0.5, y: 0.5, on: false, over: false });
  const tintTarget = useRef({ color: hex("#c7e6e0"), mix: 0 });
  const prev = useRef(new THREE.Vector2(0.5, 0.5));
  const mouse = useRef(new THREE.Vector2(0.5, 0.5));
  const vel = useRef(new THREE.Vector2());
  const fade = useRef(1);
  const activity = useRef(0);
  const idleMix = useRef(1);
  const scrollPrev = useRef(0);
  const scrollVel = useRef(0);
  const scrollPos = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uVel: { value: new THREE.Vector2() },
      uMouseOn: { value: 0 },
      uTint: { value: hex("#c7e6e0") },
      uTintMix: { value: 0 },
      uFade: { value: 1 },
      uScroll: { value: 0 },
      uScrollVel: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    activity.current = performance.now() - 3000;
    const touch = () => {
      activity.current = performance.now();
    };
    const onMove = (e: PointerEvent) => {
      pointer.current.x = e.clientX / window.innerWidth;
      pointer.current.y = 1 - e.clientY / window.innerHeight;
      pointer.current.on = true;
      // over a card, panel, nav or dialog the background stays calm
      pointer.current.over = !!(e.target as Element | null)?.closest?.(
        '.glass, .spot, nav, [role="dialog"]'
      );
      touch();
    };
    const onLeave = () => {
      pointer.current.on = false;
    };
    const onTint = (e: Event) => {
      const c = (e as CustomEvent<string>).detail;
      if (c) {
        tintTarget.current.color = hex(c);
        tintTarget.current.mix = 0.9;
      } else {
        tintTarget.current.mix = 0;
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", touch, { passive: true });
    window.addEventListener("keydown", touch);
    window.addEventListener("touchstart", touch, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("deku:tint", onTint);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", touch);
      window.removeEventListener("keydown", touch);
      window.removeEventListener("touchstart", touch);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("deku:tint", onTint);
    };
  }, []);

  useFrame((state, dt) => {
    const u = uniforms;
    // reduced motion keeps the loop but slows it down instead of freezing it
    u.uTime.value = state.clock.elapsedTime * SPEED * (reduced ? 0.5 : 1);
    u.uRes.value.set(state.size.width, state.size.height);

    // idle: after a quiet moment a ghost cursor drifts through the lines
    const clock = state.clock.elapsedTime * SPEED * 1.2;
    const idleFor = (performance.now() - activity.current) / 1000;
    idleMix.current = THREE.MathUtils.damp(
      idleMix.current,
      !reduced && idleFor > 2.2 ? 1 : 0,
      2,
      dt
    );
    const gx = 0.5 + 0.3 * Math.sin(clock * 0.31) + 0.08 * Math.sin(clock * 0.9);
    const gy = 0.5 + 0.24 * Math.cos(clock * 0.23 + 1.0) + 0.06 * Math.cos(clock * 0.7);
    const px = THREE.MathUtils.lerp(pointer.current.x, gx, idleMix.current);
    const py = THREE.MathUtils.lerp(pointer.current.y, gy, idleMix.current);

    // smooth pointer and derive a gentle velocity from it
    const k = 1 - Math.exp(-dt * 7);
    mouse.current.x += (px - mouse.current.x) * k;
    mouse.current.y += (py - mouse.current.y) * k;
    const safeDt = Math.max(dt, 1 / 240);
    const rawVx = (mouse.current.x - prev.current.x) / safeDt;
    const rawVy = (mouse.current.y - prev.current.y) / safeDt;
    prev.current.copy(mouse.current);
    const kv = 1 - Math.exp(-dt * 6);
    vel.current.x += (THREE.MathUtils.clamp(rawVx, -1.5, 1.5) * 0.6 - vel.current.x) * kv;
    vel.current.y += (THREE.MathUtils.clamp(rawVy, -1.5, 1.5) * 0.6 - vel.current.y) * kv;

    u.uMouse.value.copy(mouse.current);
    u.uVel.value.copy(vel.current);
    const real = pointer.current.on && !pointer.current.over ? 1 : 0;
    const onTarget = reduced
      ? real * 0.6
      : real * (1 - idleMix.current) + idleMix.current * 0.45;
    u.uMouseOn.value = THREE.MathUtils.damp(u.uMouseOn.value, onTarget, 5, dt);

    // scroll: position pans the field, speed twists it
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const rawScrollV = (sy - scrollPrev.current) / vh / safeDt;
    scrollPrev.current = sy;
    scrollVel.current = THREE.MathUtils.damp(
      scrollVel.current,
      THREE.MathUtils.clamp(rawScrollV * 0.2, -1.0, 1.0),
      3,
      dt
    );
    scrollPos.current = THREE.MathUtils.damp(scrollPos.current, sy / vh, 2.5, dt);
    u.uScroll.value = reduced ? 0 : scrollPos.current;
    u.uScrollVel.value = reduced ? 0 : scrollVel.current;

    // colour tint, used when a category chip is hovered
    u.uTint.value.lerp(tintTarget.current.color, 1 - Math.exp(-dt * 8));
    u.uTintMix.value = THREE.MathUtils.damp(u.uTintMix.value, tintTarget.current.mix, 6, dt);

    // lines are strongest in the hero and quieter further down the page
    const target = THREE.MathUtils.clamp(1 - window.scrollY / (window.innerHeight * 0.9), 0, 1);
    fade.current = THREE.MathUtils.damp(fade.current, target, 2.5, dt);
    u.uFade.value = fade.current;
  });

  // built by hand so the uniforms we update every frame are the exact objects
  // the renderer reads, instead of copies made by the JSX layer
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    [uniforms]
  );
  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

export default function SmokeBackground() {
  const reduced = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    []
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 1] }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      >
        <Smoke reduced={reduced} />
      </Canvas>
    </div>
  );
}
