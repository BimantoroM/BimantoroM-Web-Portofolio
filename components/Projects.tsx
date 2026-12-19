"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { categories, projects, type CategoryId, type Project } from "@/data/site";
import { contour } from "@/lib/contour";
import { spotlight } from "@/lib/useSpotlight";
import type { CardOrigin } from "./ProjectSpace";

const ProjectSpace = dynamic(() => import("./ProjectSpace"), { ssr: false });

type Filter = "all" | CategoryId;
type View = "space" | "grid";
type Opened = { project: Project; origin: CardOrigin };

const tint = (color: string) =>
  window.dispatchEvent(new CustomEvent("deku:tint", { detail: color }));

const colorOf = (id: CategoryId) =>
  categories.find((c) => c.id === id)?.color ?? "#e0489f";
const labelOf = (id: CategoryId) =>
  categories.find((c) => c.id === id)?.label ?? "";

function hexA(hex: string, a: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

export default function Projects() {
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<View>("space");
  const [open, setOpen] = useState<Opened | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  // phones get the grid first, because dragging inside a scrolling page is awkward
  useEffect(() => {
    if (window.innerWidth < 768) setView("grid");
  }, []);

  // lets the hero legend jump straight to a category
  useEffect(() => {
    const onFilter = (e: Event) => {
      setFilter((e as CustomEvent<string>).detail as Filter);
    };
    window.addEventListener("deku:filter", onFilter);
    return () => window.removeEventListener("deku:filter", onFilter);
  }, []);

  const visible = projects.filter(
    (p) => filter === "all" || p.category === filter
  );
  const activeSlugs = useMemo(() => visible.map((p) => p.slug), [visible]);

  const openProject = useCallback((project: Project, origin: CardOrigin) => {
    setRevealed(false);
    setOpen({ project, origin });
  }, []);
  const onReveal = useCallback(() => setRevealed(true), []);
  const onClosed = useCallback(() => {
    setOpen(null);
    setRevealed(false);
  }, []);

  // the card that is flipping open steps aside until the popup flips back
  const hiddenSlug = open && !revealed ? open.project.slug : null;

  return (
    <section id="work" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-[calc(var(--panel-gap)/2)]">
      <div className="glass p-6 sm:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-6xl font-semibold uppercase leading-none tracking-[0.01em] sm:text-7xl lg:text-8xl">
              Selected work
            </h2>
            <p className="mt-5 text-lg text-mute">
              A selection of projects I have worked on, both individual
              projects and assignments from my bootcamp. Each one is built end
              to end and written up with what worked, what did not and what I
              would change.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:items-end">
            <div
              role="tablist"
              aria-label="Filter projects"
              className="flex flex-wrap gap-1.5 lg:justify-end"
            >
              {[{ id: "all" as const, label: "All" }, ...categories].map((c) => {
                const selected = filter === c.id;
                return (
                  <button
                    key={c.id}
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setFilter(c.id as Filter)}
                    onMouseEnter={() => tint("color" in c ? c.color : "")}
                    onMouseLeave={() => tint("")}
                    className={`rounded-full border px-4 py-2 text-sm ${
                      selected
                        ? "glow-solid border-brand bg-brand text-white"
                        : "glow border-white/10 text-mute"
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>

            <div
              role="tablist"
              aria-label="Choose how projects are shown"
              className="inline-flex rounded-full border border-white/10 bg-black/20 p-1"
            >
              {(["space", "grid"] as const).map((v) => (
                <button
                  key={v}
                  role="tab"
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={`glow rounded-full border border-transparent px-4 py-1.5 text-sm capitalize ${
                    view === v ? "bg-white/10 text-ink" : "text-mute"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {view === "space" ? (
          <div className="space-grid relative mt-8 aspect-square max-h-[1200px] min-h-[640px] w-full overflow-hidden rounded-[24px] border border-white/10 bg-black/10">
            <ProjectSpace
              activeSlugs={activeSlugs}
              resetKey={resetKey}
              hiddenSlug={hiddenSlug}
              onOpen={openProject}
            />
            <p className="pointer-events-none absolute bottom-4 left-5 font-mono text-sm text-mute">
              Drag the cards around. Click one to open it.
            </p>
            <button
              onClick={() => setResetKey((k) => k + 1)}
              className="glow absolute bottom-3 right-4 rounded-full border border-white/10 bg-black/30 px-4 py-2 text-sm text-mute backdrop-blur"
            >
              Reset layout
            </button>
          </div>
        ) : (
          <motion.ul
            layout
            className="mt-8 grid grid-flow-dense gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {visible.map((p) => (
                <motion.li
                  key={p.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
                  className={p.featured ? "lg:col-span-2" : ""}
                >
                  <ProjectCard
                    project={p}
                    hidden={hiddenSlug === p.slug}
                    onOpen={(origin) => openProject(p, origin)}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </div>

      {open && (
        <ProjectModal
          key={open.project.slug}
          item={open}
          onReveal={onReveal}
          onClosed={onClosed}
        />
      )}
    </section>
  );
}

/* ───────────────────────── cards ───────────────────────── */

function CardBody({ project: p }: { project: Project }) {
  return (
    <>
      <div className="flex items-center justify-between text-mute">
        <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-wide">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: colorOf(p.category) }}
          />
          {labelOf(p.category)}
        </span>
        <span
          aria-hidden="true"
          className="translate-x-[-4px] text-ink opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100"
        >
          ↗
        </span>
      </div>

      <h3 className="mt-6 font-display text-5xl font-semibold leading-[0.95] tracking-[0.005em]">
        {p.title}
      </h3>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-mute">
        {p.tagline}
      </p>

      <div className="mt-8 flex flex-1 items-end justify-between gap-4">
        <ul className="flex flex-wrap gap-1.5">
          {p.stack.slice(0, p.featured ? 5 : 3).map((s) => (
            <li
              key={s}
              className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-mute"
            >
              {s}
            </li>
          ))}
        </ul>
        <div className="shrink-0 text-right">
          <div
            className="font-mono text-2xl font-semibold tabular-nums"
            style={{ color: colorOf(p.category) }}
          >
            {p.figure.value}
          </div>
          <div className="font-mono text-[11px] text-mute">{p.figure.label}</div>
        </div>
      </div>
    </>
  );
}

function ProjectCard({
  project: p,
  hidden,
  onOpen,
}: {
  project: Project;
  hidden: boolean;
  onOpen: (origin: CardOrigin) => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        onOpen({
          left: r.left,
          top: r.top,
          width: r.width,
          height: r.height,
          radius: 28,
          kind: "grid",
        });
      }}
      onMouseMove={spotlight}
      style={{ opacity: hidden ? 0 : 1 }}
      className="spot group flex h-full w-full flex-col rounded-[28px] p-7 text-left transition duration-300 hover:-translate-y-0.5"
    >
      <CardBody project={p} />
    </button>
  );
}

// The front of the card that flips, drawn to match the 3D cards in the space view.
// It is laid out at a fixed width and scaled, so it looks right at any card size.
function SpaceFace({
  project: p,
  width,
  height,
}: {
  project: Project;
  width: number;
  height: number;
}) {
  const DW = 520;
  const k = width / DW;
  const color = colorOf(p.category);
  return (
    <div
      className="flex flex-col"
      style={{
        width: DW,
        height: height / k,
        padding: 32,
        transform: `scale(${k})`,
        transformOrigin: "0 0",
      }}
    >
      <div className="flex items-center gap-[10px] font-mono text-[16px] uppercase text-[#b4c4c6]">
        <span
          className="h-[11px] w-[11px] rounded-full"
          style={{ background: color }}
        />
        {labelOf(p.category)}
      </div>
      <h3 className="mt-[14px] font-display text-[60px] font-bold leading-[0.94] text-[#f2f7f6]">
        {p.title}
      </h3>
      <p className="mt-[16px] line-clamp-2 text-[23px] leading-[29px] text-[#b4c4c6]">
        {p.tagline}
      </p>
      <div className="mt-auto flex items-end justify-between">
        <div>
          <div
            className="font-mono font-semibold"
            style={{ color, fontSize: p.figure.value.length > 6 ? 28 : 42 }}
          >
            {p.figure.value}
          </div>
          <div className="font-mono text-[15px] text-[#b4c4c6]">
            {p.figure.label}
          </div>
        </div>
        <span className="font-mono text-[15px] font-medium text-[#f2f7f6]">
          OPEN ↗
        </span>
      </div>
    </div>
  );
}

/* ───────────────────────── popup ───────────────────────── */

// front   the card turns edge-on while it drifts to the centre
// back    the popup turns in from the other side
// open    resting state
// closeBack / closeFront   the same two moves, in reverse
// gone    the card is back in its place and the clone fades away
type Stage = "front" | "back" | "open" | "closeBack" | "closeFront" | "gone";

function ProjectModal({
  item,
  onReveal,
  onClosed,
}: {
  item: Opened;
  onReveal: () => void;
  onClosed: () => void;
}) {
  const { project, origin } = item;
  const [stage, setStage] = useState<Stage>("front");
  const reduced = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const color = colorOf(project.category);

  const dx = window.innerWidth / 2 - (origin.left + origin.width / 2);
  const dy = window.innerHeight / 2 - (origin.top + origin.height / 2);
  const t = reduced ? 0 : 1;

  const cloneVariants = useMemo<Variants>(
    () => ({
      home: {
        x: 0,
        y: 0,
        scale: 1,
        rotateY: 0,
        opacity: 1,
        transition: { duration: 0.34 * t, ease: [0.2, 0.7, 0.2, 1] },
      },
      front: {
        x: dx,
        y: dy,
        scale: 1.06,
        rotateY: 90,
        opacity: 1,
        transition: { duration: 0.32 * t, ease: [0.55, 0, 0.9, 0.5] },
      },
      gone: { opacity: 0, transition: { duration: 0.22 * t } },
    }),
    [dx, dy, t]
  );

  const modalVariants = useMemo<Variants>(
    () => ({
      hidden: { rotateY: -90, scale: 0.94, opacity: 0 },
      show: {
        rotateY: 0,
        scale: 1,
        opacity: 1,
        transition: {
          default: { duration: 0.46 * t, ease: [0.2, 0.7, 0.2, 1] },
          opacity: { duration: 0 },
        },
      },
      hide: {
        rotateY: -90,
        scale: 0.94,
        opacity: 0,
        transition: {
          default: { duration: 0.28 * t, ease: [0.55, 0, 0.9, 0.5] },
          opacity: { duration: 0, delay: 0.28 * t },
        },
      },
    }),
    [t]
  );

  const requestClose = useCallback(() => {
    setStage((s) =>
      s === "front"
        ? "closeFront"
        : s === "back" || s === "open"
          ? "closeBack"
          : s
    );
  }, []);

  // lock the page, listen for Escape, and give focus back afterwards
  useEffect(() => {
    const lastFocus = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      lastFocus?.focus?.();
    };
  }, [requestClose]);

  useEffect(() => {
    if (stage === "open") closeRef.current?.focus();
    if (stage === "gone") onReveal();
  }, [stage, onReveal]);

  const cloneState =
    stage === "closeFront" ? "home" : stage === "gone" ? "gone" : "front";
  const modalState =
    stage === "front" ? "hidden" : stage === "back" || stage === "open" ? "show" : "hide";

  const links = (
    [
      ["Source on GitHub", project.links.github],
      ["Live demo", project.links.demo],
      ["Slides", project.links.slides],
    ] as const
  ).filter(([, href]) => href);

  return (
    <div className="fixed inset-0 z-50">
      <motion.div
        className="absolute inset-0 bg-bg/75 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{
          opacity: stage === "closeFront" || stage === "gone" ? 0 : 1,
        }}
        transition={{ duration: 0.3 * t }}
        onClick={requestClose}
      />

      {/* the card, turning edge-on */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute overflow-hidden border border-white/20"
        style={{
          left: origin.left,
          top: origin.top,
          width: origin.width,
          height: origin.height,
          borderRadius: origin.radius,
          transformPerspective: 1400,
          background:
            origin.kind === "space"
              ? `radial-gradient(circle at 95% 5%, ${hexA(color, 0.3)}, transparent 70%), linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.02) 30%, transparent 31%), linear-gradient(135deg, rgba(32,47,53,0.97), rgba(15,24,28,0.95))`
              : `radial-gradient(circle at 95% 5%, ${hexA(color, 0.18)}, transparent 70%), rgba(20,30,35,0.92)`,
        }}
        variants={cloneVariants}
        initial="home"
        animate={cloneState}
        onAnimationComplete={(def) => {
          if (def === "front") setStage((s) => (s === "front" ? "back" : s));
          if (def === "home") setStage((s) => (s === "closeFront" ? "gone" : s));
          if (def === "gone") onClosed();
        }}
      >
        {origin.kind === "space" ? (
          <SpaceFace project={project} width={origin.width} height={origin.height} />
        ) : (
          <div className="group flex h-full w-full flex-col p-7 text-left">
            <CardBody project={project} />
          </div>
        )}
      </motion.div>

      {/* the popup, turning in from the other side */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-3">
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-title"
          className="glass glass-strong relative flex h-[min(46rem,calc(100svh-1.5rem))] w-[min(72rem,calc(100vw-1.5rem))] flex-col overflow-hidden p-5 sm:p-7"
          style={{
            ...contour(
              9 + (projects.findIndex((p) => p.slug === project.slug) % 12)
            ),
            transformPerspective: 1600,
            pointerEvents: stage === "open" ? "auto" : "none",
          }}
          variants={modalVariants}
          initial="hidden"
          animate={modalState}
          onAnimationComplete={(def) => {
            if (def === "show") setStage((s) => (s === "back" ? "open" : s));
            if (def === "hide") setStage((s) => (s === "closeBack" ? "closeFront" : s));
          }}
        >
          <button
            ref={closeRef}
            onClick={requestClose}
            aria-label="Close project details"
            className="glow absolute right-5 top-5 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/10 text-mute sm:right-7 sm:top-7"
          >
            ✕
          </button>

          <header className="flex items-end justify-between gap-6 pr-12">
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wide text-mute">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ background: color }}
                />
                {labelOf(project.category)}
              </p>
              <h3
                id="project-title"
                className="mt-2 font-display text-4xl font-semibold leading-[0.95] sm:text-5xl"
              >
                {project.title}
              </h3>
            </div>
            <div className="hidden shrink-0 text-right sm:block">
              <div
                className="font-mono text-2xl font-semibold tabular-nums"
                style={{ color }}
              >
                {project.figure.value}
              </div>
              <div className="font-mono text-[11px] text-mute">
                {project.figure.label}
              </div>
            </div>
          </header>

          <div className="mt-5 grid min-h-0 flex-1 gap-4 overflow-y-auto lg:grid-cols-[5fr_7fr] lg:overflow-visible">
            {/* details */}
            <section className="rounded-[24px] border border-white/10 bg-white/[0.03] p-6 lg:min-h-0 lg:overflow-y-auto">
              <p className="leading-relaxed text-mute">{project.summary}</p>

              <h4 className="mt-7 text-sm font-medium">What I built</h4>
              <ul className="mt-3 space-y-3">
                {project.highlights.map((h) => (
                  <li
                    key={h}
                    className="flex gap-3 text-[15px] leading-relaxed text-ink/90"
                  >
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ background: color }}
                    />
                    {h}
                  </li>
                ))}
              </ul>

              <h4 className="mt-7 text-sm font-medium">Tools</h4>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {project.stack.map((s) => (
                  <li
                    key={s}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-mute"
                  >
                    {s}
                  </li>
                ))}
              </ul>

              {links.length > 0 && (
                <div className="mt-8 flex flex-wrap gap-3">
                  {links.map(([label, href]) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="glow-solid rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white"
                    >
                      {label}
                    </a>
                  ))}
                </div>
              )}
            </section>

            {/* presentation */}
            <section className="relative min-h-[18rem] overflow-hidden rounded-[24px] border border-white/10 bg-black/25 lg:min-h-0">
              {project.deck ? (
                <iframe
                  src={project.deck}
                  title={`${project.title} presentation`}
                  loading="lazy"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
              ) : (
                <>
                  <p className="absolute left-6 top-5 font-mono text-xs uppercase tracking-wide text-mute">
                    Presentation
                  </p>
                  <div className="absolute inset-0 grid place-items-center p-6">
                    <div className="text-center">
                      <div className="mx-auto h-14 w-24 rounded-xl border border-dashed border-white/20" />
                      <p className="mt-4 text-sm text-mute">
                        Slides for this project are coming soon.
                      </p>
                    </div>
                  </div>
                </>
              )}
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
