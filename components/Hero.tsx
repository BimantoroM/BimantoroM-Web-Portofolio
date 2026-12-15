"use client";

import { site } from "@/data/site";

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-svh items-center">
      <div className="mx-auto w-full max-w-7xl px-6 pb-16 pt-32">
        <div
          className="glass rise max-w-2xl p-8 sm:p-12"
          style={{ animationDelay: "100ms" }}
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3.5 py-2 text-sm text-mute">
            <span className="live-dot h-2 w-2 shrink-0 rounded-full bg-[#3fb8a8]" />
            {site.status}
          </p>

          <h1 className="mt-7 font-display text-6xl font-bold uppercase leading-[0.9] tracking-[0.005em] sm:text-7xl lg:text-8xl">
            Turning data into models people can trust.
          </h1>

          <p className="mt-7 max-w-md text-lg leading-relaxed text-mute">
            My name is {site.name}. I build models, retrieval systems and agents,
            and I care that the results are explainable, measured honestly and
            easy to use.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#work"
              className="glow-solid rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white"
            >
              See my work
            </a>
            <a
              href="#contact"
              className="glow rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-ink"
            >
              Get in touch
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
