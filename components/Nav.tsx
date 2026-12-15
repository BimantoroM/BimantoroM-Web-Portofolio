"use client";

import { useEffect, useState } from "react";

const links = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export default function Nav() {
  const [active, setActive] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    links.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <header className="fixed inset-x-0 top-4 z-40 flex justify-center px-4">
      <nav
        aria-label="Primary"
        className={`nav-clouds relative flex w-full max-w-3xl items-center justify-between rounded-full border border-white/10 px-3 py-2 backdrop-blur-xl transition-colors duration-300 ${
          scrolled ? "bg-bg/60" : "bg-bg/35"
        }`}
      >
        <a
          href="#top"
          aria-label="bima, back to top"
          className="glow rounded-full border border-transparent px-4 py-1 text-xl font-semibold tracking-tight"
        >
          bima<span className="text-accent">.</span>
        </a>
        <ul className="flex items-center gap-1">
          {links.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                aria-current={active === l.id ? "true" : undefined}
                className={`glow rounded-full border border-transparent px-3 py-1.5 text-sm ${
                  active === l.id ? "bg-white/10 text-ink" : "text-mute"
                }`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
