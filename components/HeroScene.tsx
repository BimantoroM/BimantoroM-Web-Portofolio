"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { categories } from "@/data/site";

const vertexShader = /* glsl */ `
  attribute float aCluster;
  attribute float aSeed;

  uniform float uTime;
  uniform vec3 uMouse;
  uniform float uRadius;
  uniform float uStrength;
  uniform float uFocus;
  uniform float uFocusMix;
  uniform float uSize;
  uniform vec3 uColors[6];

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;

    // slow organic drift, different for every point
    p += 0.07 * vec3(
      sin(uTime * 0.6 + aSeed * 20.0),
      cos(uTime * 0.5 + aSeed * 31.0),
      sin(uTime * 0.4 + aSeed * 17.0)
    );

    vec4 world = modelMatrix * vec4(p, 1.0);

    // push points away from the pointer
    vec3 d = world.xyz - uMouse;
    float dist = length(d.xy);
    float push = smoothstep(uRadius, 0.0, dist);
    vec2 dir = normalize(d.xy + vec2(0.0001));
    world.xy += dir * push * uStrength;
    world.z += push * 0.6;

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;

    int idx = int(aCluster + 0.5);
    bool isNoise = idx > 4;
    bool match = abs(aCluster - uFocus) < 0.5;
    float focusMask = mix(1.0, match ? 1.0 : 0.14, uFocusMix);

    vColor = uColors[idx];
    vAlpha = focusMask * (isNoise ? 0.35 : 0.95);

    float base = isNoise ? 1.3 : 2.2 + aSeed * 1.8;
    float boost = 1.0 + (match ? 0.35 * uFocusMix : 0.0) + push * 0.8;
    gl_PointSize = uSize * base * boost * (12.0 / -mv.z);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(vColor, a * vAlpha);
    #include <colorspace_fragment>
  }
`;

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand: () => number) {
  const u = Math.max(rand(), 1e-6);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

type PointerRef = React.MutableRefObject<{ x: number; y: number }>;

function Cloud({
  focus,
  pointer,
  reduced,
}: {
  focus: number;
  pointer: PointerRef;
  reduced: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const { size, viewport } = useThree();

  const geometry = useMemo(() => {
    const rand = mulberry32(7);
    const clusterCount = categories.length;
    const perCluster = 1100;
    const noise = 900;
    const total = clusterCount * perCluster + noise;

    const positions = new Float32Array(total * 3);
    const cluster = new Float32Array(total);
    const seed = new Float32Array(total);

    // cluster centres spread through a loose 3D shape
    const centres = categories.map((_, i) => {
      const a = (i / clusterCount) * Math.PI * 2 + 0.4;
      return new THREE.Vector3(
        Math.cos(a) * 2.1,
        Math.sin(a) * 1.7,
        Math.sin(a * 2.0 + 1.0) * 1.3
      );
    });

    let n = 0;
    centres.forEach((c, ci) => {
      const sx = 0.5 + rand() * 0.25;
      const sy = 0.45 + rand() * 0.25;
      const sz = 0.5 + rand() * 0.25;
      for (let i = 0; i < perCluster; i++) {
        positions[n * 3] = c.x + gaussian(rand) * sx;
        positions[n * 3 + 1] = c.y + gaussian(rand) * sy;
        positions[n * 3 + 2] = c.z + gaussian(rand) * sz;
        cluster[n] = ci;
        seed[n] = rand();
        n++;
      }
    });
    for (let i = 0; i < noise; i++) {
      positions[n * 3] = gaussian(rand) * 2.6;
      positions[n * 3 + 1] = gaussian(rand) * 2.0;
      positions[n * 3 + 2] = gaussian(rand) * 1.8;
      cluster[n] = 5;
      seed[n] = rand();
      n++;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aCluster", new THREE.BufferAttribute(cluster, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector3(99, 99, 0) },
      uRadius: { value: 1.6 },
      uStrength: { value: 0.95 },
      uFocus: { value: -1 },
      uFocusMix: { value: 0 },
      uSize: { value: 1 },
      uColors: {
        value: [
          ...categories.map((c) => new THREE.Color(c.color)),
          new THREE.Color("#5b6378"),
        ],
      },
    }),
    []
  );

  const ray = useMemo(() => new THREE.Vector3(), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const rot = useRef({ x: 0, y: 0 });

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const u = uniforms;
    const t = reduced ? 0 : state.clock.elapsedTime;
    u.uTime.value = t;
    u.uSize.value = state.gl.getPixelRatio();

    // pointer on the z = 0 plane in world space
    ray
      .set(pointer.current.x, pointer.current.y, 0.5)
      .unproject(state.camera)
      .sub(state.camera.position)
      .normalize();
    const k = -state.camera.position.z / ray.z;
    hit.copy(state.camera.position).addScaledVector(ray, k);
    u.uMouse.value.lerp(hit, 1 - Math.exp(-dt * 12));

    if (focus >= 0) u.uFocus.value = focus;
    u.uFocusMix.value = THREE.MathUtils.damp(
      u.uFocusMix.value,
      focus >= 0 ? 1 : 0,
      6,
      dt
    );

    // layout: cloud sits on the right on wide screens, centred behind text on small ones
    const wide = size.width > 900;
    const targetX = wide ? viewport.width * 0.2 : 0;
    const targetScale = wide ? 1 : 0.7;
    g.position.x = THREE.MathUtils.damp(g.position.x, targetX, 4, dt);
    const s = THREE.MathUtils.damp(g.scale.x, targetScale, 4, dt);
    g.scale.setScalar(s);

    // slow spin plus a gentle tilt that follows the pointer
    const targetRy = reduced ? 0 : t * 0.07 + pointer.current.x * 0.35;
    const targetRx = reduced ? 0 : -pointer.current.y * 0.2;
    rot.current.y = THREE.MathUtils.damp(rot.current.y, targetRy, 3, dt);
    rot.current.x = THREE.MathUtils.damp(rot.current.x, targetRx, 3, dt);
    g.rotation.set(rot.current.x, rot.current.y, 0);
  });

  return (
    <group ref={group}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export default function HeroScene({ focus }: { focus: number }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 9, y: 9 });
  const [active, setActive] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const el = wrapper.current;
    if (!el) return;

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.current.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    };
    const onLeave = () => {
      pointer.current.x = 9;
      pointer.current.y = 9;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    // pause rendering when the hero is off screen
    const io = new IntersectionObserver(([entry]) =>
      setActive(entry.isIntersecting)
    );
    io.observe(el);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrapper} className="absolute inset-0" aria-hidden="true">
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 7.5], fov: 45 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      >
        <Cloud focus={focus} pointer={pointer} reduced={reduced} />
      </Canvas>
    </div>
  );
}
