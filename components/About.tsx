"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { approach, site, timeline, type TimelineItem } from "@/data/site";
import { contour } from "@/lib/contour";

export default function About() {
  const [open, setOpen] = useState<TimelineItem | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const openItem = (t: TimelineItem) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setOpen(t);
  };
  const close = useCallback(() => {
    setOpen(null);
    lastFocus.current?.focus();
  }, []);

  return (
    <section id="about" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-[calc(var(--panel-gap)/2)]">
      <div className="grid gap-[var(--panel-gap)] lg:grid-cols-[1.1fr_1fr]">
        <div className="glass p-8 sm:p-10">
          <h2 className="font-display text-6xl font-semibold uppercase leading-none tracking-[0.01em] sm:text-7xl lg:text-8xl">
            How I work
          </h2>
          <div className="mt-6 max-w-lg space-y-4 leading-relaxed text-mute">
            <p>
              I am an aspiring data scientist with a background in animation,
              currently completing a Data Science and Machine Learning
              bootcamp at Dibimbing. I learn by building, and my portfolio
              includes twelve end-to-end projects across forecasting, natural
              language processing, computer vision, retrieval and
              recommendation.
            </p>
            <p>
              My work centers on framing the right question, evaluating models
              honestly and presenting results that stakeholders can understand
              and act on. I am based in {site.location}.
            </p>
          </div>

          <ul className="mt-10 space-y-7">
            {approach.map((a) => (
              <li key={a.title}>
                <h3 className="font-medium">{a.title}</h3>
                <p className="mt-1.5 max-w-md text-[15px] leading-relaxed text-mute">
                  {a.text}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass p-8 sm:p-10">
          <h3 className="font-display text-3xl font-semibold uppercase tracking-[0.01em]">
            Path so far
          </h3>
          <ol className="relative mt-8 space-y-9 border-l border-white/10 pl-8">
            {timeline.map((t, i) => (
              <li key={t.title} className="relative">
                <span
                  className={`absolute -left-[37px] top-1.5 h-2.5 w-2.5 rounded-full border ${
                    i === timeline.length - 1
                      ? "border-accent bg-accent"
                      : "border-mute/60 bg-bg"
                  }`}
                />
                {t.popup ? (
                  <button
                    type="button"
                    onClick={() => openItem(t)}
                    aria-haspopup="dialog"
                    className="group block w-full max-w-sm text-left"
                  >
                    <span className="flex items-start gap-2 font-medium transition-colors duration-200 group-hover:text-accent group-focus-visible:text-accent">
                      <span className="underline decoration-white/20 decoration-1 underline-offset-4 transition-colors duration-200 group-hover:decoration-accent/70">
                        {t.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-0.5 -translate-x-1 text-sm opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                      >
                        ↗
                      </span>
                    </span>
                    <span className="mt-1.5 block text-[15px] leading-relaxed text-mute">
                      {t.detail}
                    </span>
                  </button>
                ) : (
                  <>
                    <h3 className="font-medium">{t.title}</h3>
                    <p className="mt-1.5 max-w-sm text-[15px] leading-relaxed text-mute">
                      {t.detail}
                    </p>
                  </>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <PathModal item={open} onClose={close} />
    </section>
  );
}

function PathModal({
  item,
  onClose,
}: {
  item: TimelineItem | null;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!item) return;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [item, onClose]);

  const d = item?.popup;

  return (
    <AnimatePresence>
      {item && d && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute inset-0 bg-bg/75 backdrop-blur-md"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="path-title"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
            style={contour(7 + Math.max(0, timeline.indexOf(item)))}
            className="glass glass-strong relative max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-b-none p-7 sm:rounded-b-[32px] sm:p-9"
          >
            <button
              ref={closeRef}
              onClick={onClose}
              aria-label="Close details"
              className="glow absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full border border-white/10 text-mute"
            >
              ✕
            </button>

            <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs uppercase tracking-wide text-mute">
              <span className="h-2 w-2 rounded-full bg-accent" />
              {d.period}
            </p>

            <h3
              id="path-title"
              className="mt-4 pr-10 font-display text-5xl font-semibold leading-[0.95]"
            >
              {item.title}
            </h3>
            <p className="mt-3 text-mute">{d.subtitle}</p>

            <dl className="mt-7 flex flex-wrap gap-3">
              {d.stats.map((s) => (
                <div
                  key={s.label}
                  className="min-w-[8.5rem] rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3"
                >
                  <dt className="font-mono text-xl font-semibold tabular-nums text-accent">
                    {s.value}
                  </dt>
                  <dd className="mt-0.5 font-mono text-[11px] text-mute">
                    {s.label}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 space-y-6 border-t border-white/10 pt-7">
              {d.sections.map((s) => (
                <section key={s.label}>
                  <h4 className="font-mono text-xs uppercase tracking-wide text-ink/70">
                    {s.label}
                  </h4>
                  <p className="mt-2 text-[15px] leading-relaxed text-mute">
                    {s.text}
                  </p>
                </section>
              ))}
            </div>

            <ul className="mt-8 flex flex-wrap gap-1.5">
              {d.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-mute"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
