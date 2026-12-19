import { certifications, skills } from "@/data/site";

export default function Skills() {
  return (
    <section
      id="skills"
      className="mx-auto max-w-7xl scroll-mt-20 space-y-[var(--panel-gap)] px-6 py-[calc(var(--panel-gap)/2)]"
    >
      <div className="glass p-8 sm:p-10">
        <h2 className="font-display text-6xl font-semibold uppercase leading-none tracking-[0.01em] sm:text-7xl lg:text-8xl">
          Toolbox
        </h2>
        <dl className="mt-8 divide-y divide-white/10 border-y border-white/10">
          {skills.map((s) => (
            <div
              key={s.group}
              className="grid gap-4 py-6 md:grid-cols-[220px_1fr] md:gap-10"
            >
              <dt className="font-medium">{s.group}</dt>
              <dd>
                <ul className="flex flex-wrap gap-2">
                  {s.items.map((item) => (
                    <li
                      key={item}
                      className="glow rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 font-mono text-xs text-mute"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div id="certifications" className="glass scroll-mt-24 p-8 sm:p-10">
        <h2 className="font-display text-6xl font-semibold uppercase leading-none tracking-[0.01em] sm:text-7xl lg:text-8xl">
          Certifications
        </h2>
        <p className="mt-5 max-w-xl text-mute">
          Skill assessments I have completed on HackerRank. Each card links to
          the credential so it can be verified.
        </p>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {certifications.map((c) => {
            // "SQL (Advanced)" -> name "SQL", level "Advanced"
            const m = c.title.match(/^(.*?)\s*\((.*)\)$/);
            const name = m ? m[1] : c.title;
            const level = m ? m[2] : "";
            const body = (
              <>
                <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wide text-mute">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-accent" />
                    {c.issuer}
                  </span>
                  {c.url && (
                    <span
                      aria-hidden="true"
                      className="text-ink opacity-60 transition duration-300 group-hover:translate-x-0.5 group-hover:opacity-100"
                    >
                      ↗
                    </span>
                  )}
                </div>

                <h3 className="mt-6 font-display text-5xl font-semibold leading-[0.95]">
                  {name}
                </h3>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs text-mute">
                  {level && (
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-ink/90">
                      {level}
                    </span>
                  )}
                  <span>Issued {c.issued}</span>
                </div>

                <div className="mt-auto pt-8">
                  <p className="font-mono text-[11px] text-mute/80">
                    ID {c.credentialId}
                  </p>
                  {c.url && (
                    <p className="mt-2 text-sm font-medium text-ink underline decoration-white/25 underline-offset-4 transition-colors group-hover:decoration-accent">
                      View credential
                    </p>
                  )}
                </div>
              </>
            );

            const card =
              "group flex h-full flex-col rounded-[24px] border border-white/10 bg-white/[0.03] p-6 transition duration-300";

            return (
              <li key={c.credentialId}>
                {c.url ? (
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${c.title}, ${c.issuer} certificate, opens in a new tab`}
                    className={`${card} hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.06]`}
                  >
                    {body}
                  </a>
                ) : (
                  <div className={card}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
