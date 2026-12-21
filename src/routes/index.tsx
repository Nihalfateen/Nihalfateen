import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail } from "lucide-react";
import { Component, lazy, type ReactNode, Suspense, useEffect, useRef, useState } from "react";

import { certificates, education, experience, languages, person, projects, skills } from "@/content/profile";
import { journey } from "@/journey/state";
import { activeStation, stationCoordinate, stations } from "@/journey/stations";

const Scene = lazy(() => import("@/journey/Scene"));

const title = "Nihal Fateen | Software Engineer in Robotics, Salesforce & Applied AI";
const description =
  "Travel Nihal Fateen's career path in 3D: computer systems engineering, Flutter apps, Salesforce development, a robotics MSc and applied AI projects.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

/** Where the 3D scene cannot start, the page keeps its night backdrop and all of its text. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Chips({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} className="rounded-md border border-border bg-secondary/60 px-2.5 py-1 font-mono text-xs text-foreground">
          {item}
        </li>
      ))}
    </ul>
  );
}

function Stop({
  index,
  wide = false,
  register,
  children,
}: {
  index: number;
  wide?: boolean;
  register: (index: number, el: HTMLElement | null) => void;
  children: ReactNode;
}) {
  const station = stations[index];
  const left = station?.side === 1;
  return (
    <section
      id={station?.id}
      ref={(el) => register(index, el)}
      className="pointer-events-none relative flex min-h-screen items-end px-4 pb-16 pt-[52vh] sm:px-8 lg:items-center lg:px-16 lg:py-28"
    >
      <div
        data-panel
        className={`pointer-events-auto w-full rounded-2xl border border-border bg-card/75 p-6 shadow-2xl shadow-background/60 backdrop-blur-xl sm:p-8 ${
          wide ? "lg:max-w-2xl" : "lg:max-w-xl"
        } ${left ? "lg:mr-auto" : "lg:ml-auto lg:mr-44"}`}
      >
        {children}
      </div>
    </section>
  );
}

function Kicker({ index, children }: { index: number; children: string }) {
  return (
    <p className="mb-3 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em] text-signal">
      <span className="rounded-sm bg-signal px-1.5 py-0.5 text-signal-foreground">{String(index).padStart(2, "0")}</span>
      {children}
    </p>
  );
}

function Heading({ children }: { children: string }) {
  return <h2 className="font-display text-3xl font-semibold leading-tight text-foreground sm:text-4xl">{children}</h2>;
}

function Index() {
  const sections = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState(projects[0]?.id ?? "");
  const project = projects.find((p) => p.id === selected) ?? projects[0];

  const register = (index: number, el: HTMLElement | null) => {
    sections.current[index] = el;
  };

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    journey.motion = reduce.matches ? 0 : 1;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const centers = sections.current.map((el) => {
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        return r.top + window.scrollY + r.height / 2;
      });
      journey.target = stationCoordinate(centers, window.scrollY + window.innerHeight / 2);
      setActive(activeStation(journey.target));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const flutter = experience.find((job) => job.role.startsWith("Flutter"));
  const salesforce = experience.find((job) => job.role.startsWith("Salesforce"));
  const bsc = education.find((item) => item.degree.startsWith("BSc"));
  const msc = education.find((item) => item.degree.startsWith("MSc"));
  const dissertation = projects.find((p) => p.id === "anomaly");

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <div className="fixed inset-0 bg-linear-to-b from-background via-accent/40 to-background" aria-hidden>
        <ClientOnly fallback={null}>
          <SceneBoundary>
            <Suspense fallback={null}>
              <Scene projectIds={projects.map((p) => p.id)} selectedProject={selected} onSelectProject={setSelected} />
            </Suspense>
          </SceneBoundary>
        </ClientOnly>
      </div>

      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-4 sm:px-8 lg:px-16">
        <a href="#start" className="pointer-events-auto font-display text-lg font-bold tracking-wide text-foreground">
          NIHAL<span className="text-signal">.</span>FATEEN
        </a>
        <a
          href={`mailto:${person.email}`}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-2 text-sm font-medium text-foreground backdrop-blur-md transition-colors hover:bg-accent"
        >
          <Mail className="size-4" aria-hidden /> Get in touch
        </a>
      </header>

      <nav
        aria-label="Career path"
        className="fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 lg:block xl:right-8"
      >
        <ol className="relative flex flex-col gap-5 before:absolute before:bottom-2 before:right-[5px] before:top-2 before:w-px before:bg-border">
          {stations.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={i === active ? "step" : undefined}
                className="group flex items-center justify-end gap-3 text-right"
              >
                <span
                  className={`font-mono text-xs transition-colors ${
                    i === active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                  }`}
                >
                  {s.year ? <span className="mr-2 text-signal">{s.year}</span> : null}
                  {s.label}
                </span>
                <span
                  className={`relative size-[11px] rounded-full border transition-all ${
                    i === active
                      ? "scale-125 border-signal bg-signal"
                      : i < active
                        ? "border-primary bg-primary"
                        : "border-muted-foreground bg-background"
                  }`}
                />
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <main className="relative z-10">
        <Stop index={0} register={register}>
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-signal">{person.location}</p>
          <h1 className="font-display text-5xl font-bold leading-[1.02] text-foreground sm:text-6xl">{person.name}</h1>
          <p className="mt-3 font-display text-xl font-medium text-primary sm:text-2xl">
            {person.role} · {person.focus}
          </p>
          <p className="mt-5 leading-relaxed text-muted-foreground">{person.summary}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#greenwich"
              className="inline-flex items-center gap-2 rounded-full bg-signal px-5 py-3 font-semibold text-signal-foreground transition-transform hover:-translate-y-0.5"
            >
              Ride the career path <ArrowDown className="size-4" aria-hidden />
            </a>
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 font-medium text-foreground transition-colors hover:bg-accent"
            >
              Jump to projects
            </a>
          </div>
          <p className="mt-6 hidden font-mono text-xs text-muted-foreground lg:block">
            Move your pointer: the arm reaches for it. Click things along the way.
          </p>
        </Stop>

        <Stop index={1} register={register}>
          <Kicker index={1}>{bsc?.period ?? ""}</Kicker>
          <Heading>Engineering the foundations</Heading>
          <p className="mt-3 font-display text-lg text-primary">{bsc?.degree}</p>
          <p className="text-muted-foreground">
            {bsc?.school} · {bsc?.note}
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Where the path starts: hardware, software and the systems that connect them.
          </p>
        </Stop>

        <Stop index={2} register={register}>
          <Kicker index={2}>{flutter?.place ?? ""}</Kicker>
          <Heading>Shipping mobile apps</Heading>
          <p className="mt-3 font-display text-lg text-primary">{flutter?.role}</p>
          <p className="text-muted-foreground">{flutter?.company}</p>
          {flutter?.points.map((point) => (
            <p key={point} className="mt-4 leading-relaxed text-muted-foreground">
              {point}
            </p>
          ))}
          <div className="mt-5">
            <Chips items={["Flutter", "Dart", "REST", "GraphQL", "Firebase"]} />
          </div>
        </Stop>

        <Stop index={3} register={register}>
          <Kicker index={3}>{salesforce?.period ?? ""}</Kicker>
          <Heading>Building on the Salesforce cloud</Heading>
          <p className="mt-3 font-display text-lg text-primary">{salesforce?.role}</p>
          <p className="text-muted-foreground">
            {salesforce?.company} · {salesforce?.place}
          </p>
          {salesforce?.points.map((point) => (
            <p key={point} className="mt-4 leading-relaxed text-muted-foreground">
              {point}
            </p>
          ))}
          <div className="mt-5">
            <Chips items={["Workflow automation", "REST/SOAP integrations", "Salesforce CLI", "Git"]} />
          </div>
        </Stop>

        <Stop index={4} register={register}>
          <Kicker index={4}>{msc?.period ?? ""}</Kicker>
          <Heading>Into robotics and intelligent systems</Heading>
          <p className="mt-3 font-display text-lg text-primary">{msc?.degree}</p>
          <p className="text-muted-foreground">{msc?.school}</p>
          <p className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-signal">{dissertation?.kind}</p>
          <p className="mt-1 font-medium text-foreground">{dissertation?.name}</p>
          {dissertation?.points.map((point) => (
            <p key={point} className="mt-2 leading-relaxed text-muted-foreground">
              {point}
            </p>
          ))}
          <div className="mt-5">
            <Chips items={[...(dissertation?.stack ?? []), ...(dissertation?.methods ?? [])]} />
          </div>
        </Stop>

        <Stop index={5} wide register={register}>
          <Kicker index={5}>Selected AI projects</Kicker>
          <Heading>What I build with it</Heading>
          <div role="tablist" aria-label="Projects" className="mt-5 flex flex-wrap gap-2">
            {projects.map((p) => (
              <button
                key={p.id}
                role="tab"
                type="button"
                aria-selected={p.id === selected}
                onClick={() => setSelected(p.id)}
                className={`rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                  p.id === selected
                    ? "border-signal bg-signal text-signal-foreground"
                    : "border-border text-foreground hover:bg-accent"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
          {project ? (
            <div role="tabpanel" className="mt-6">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">{project.kind}</p>
              <h3 className="mt-1 font-display text-2xl font-semibold text-foreground">{project.name}</h3>
              {project.points.map((point) => (
                <p key={point} className="mt-3 leading-relaxed text-muted-foreground">
                  {point}
                </p>
              ))}
              <div className="mt-5">
                <Chips items={[...project.stack, ...project.methods]} />
              </div>
            </div>
          ) : null}
          <p className="mt-6 hidden font-mono text-xs text-muted-foreground lg:block">
            Each glowing node is a project: click one to open it.
          </p>
        </Stop>

        <Stop index={6} wide register={register}>
          <Kicker index={6}>Toolkit and contact</Kicker>
          <Heading>Let's build something</Heading>
          <p className="mt-3 leading-relaxed text-muted-foreground">{person.openTo}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={`mailto:${person.email}`}
              className="inline-flex items-center gap-2 rounded-full bg-signal px-5 py-3 font-semibold text-signal-foreground transition-transform hover:-translate-y-0.5"
            >
              <Mail className="size-4" aria-hidden /> {person.email}
            </a>
            <a
              href={person.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 font-medium text-foreground transition-colors hover:bg-accent"
            >
              <Linkedin className="size-4" aria-hidden /> LinkedIn <ArrowUpRight className="size-4" aria-hidden />
            </a>
            <a
              href={person.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 font-medium text-foreground transition-colors hover:bg-accent"
            >
              <Github className="size-4" aria-hidden /> GitHub <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </div>

          <div className="mt-8 space-y-5">
            {skills.map((set) => (
              <div key={set.group}>
                <h3 className="mb-2 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">{set.group}</h3>
                <Chips items={set.items} />
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">Certificates</h3>
              <ul className="space-y-1.5 text-sm text-foreground">
                {certificates.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-2 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">Languages</h3>
              <ul className="space-y-1.5 text-sm text-foreground">
                {languages.map((item) => (
                  <li key={item.name} className="flex justify-between gap-4">
                    <span>{item.name}</span>
                    <span className="text-muted-foreground">{item.level}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Stop>
      </main>
    </div>
  );
}
