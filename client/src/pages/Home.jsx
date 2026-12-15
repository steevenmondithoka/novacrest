import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  Building2,
  GraduationCap,
  Briefcase,
  Lightbulb,
  Factory,
  UserCheck,
  Cpu,
  Rocket,
  Award,
  Mail,
  Phone,
  ArrowUpRight,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  X,
  MapPin,
} from "lucide-react";
import useSeo from "../hooks/useSeo";
import { useSettings } from "../context/SettingsContext";
import useApi from "../hooks/useApi";
import useServices from "../hooks/useServices";
import { getProjects, getUpdates } from "../services/contentService";
import {
  careerAreas,
  whyChoose,
  projects as staticProjects,
  projectCategories,
  updates as staticUpdates,
} from "../data";
import {
  Heading,
  LinkButton,
  DemoBadge,
  ExternalButton,
  Eyebrow,
  Carousel,
} from "../components/common/ui";
import Scene from "../components/common/Scene";
import { Reveal, Count, Phone3D } from "../components/common/fx";
import { Faq, STEPS } from "../components/common/sections";

const icons = [Lightbulb, Factory, UserCheck, Cpu, Rocket, Award];
const svcKinds = [
  "house",
  "interior",
  "blueprint",
  "facade",
  "skyline",
  "site",
];
const kindOf = {
  "Architectural Projects": "house",
  "Interior Design": "interior",
  "Exterior Design": "facade",
  "Training Initiatives": "learning",
  "Professional Activities": "site",
};

const Cover = ({ p, className }) =>
  p.image ? (
    <img
      src={p.image}
      alt={p.title}
      loading="lazy"
      className={`object-cover ${className}`}
    />
  ) : (
    <Scene kind={kindOf[p.category]} label={p.title} className={className} />
  );

const fmt = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const isRecent = (d, days = 14) => {
  const age = Date.now() - new Date(d).getTime();
  return Number.isFinite(age) && age >= 0 && age <= days * 864e5;
};

// Top horizontal scrolling news/updates ticker (clean text-only, opens pop-up on click)
function UpdatesTicker({ updates, onSelect }) {
  if (!updates?.length) return null;
  const repeatCount = Math.max(1, Math.ceil(6 / updates.length));
  const base = Array.from({ length: repeatCount }, () => updates).flat();
  const track = [...base, ...base];

  return (
    <div
      aria-label="Latest updates ticker"
      className="relative z-20 border-y border-white/15 bg-zinc-950/80 backdrop-blur-md"
    >
      <div className="container-x flex items-center gap-4 py-2.5">
        <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-950">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          Updates
        </span>

        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="marquee flex w-max items-center gap-10 hover:[animation-play-state:paused]">
            {track.map((u, idx) => (
              <button
                key={`${u.id}-${idx}`}
                type="button"
                onClick={() => onSelect(u)}
                className="group inline-flex shrink-0 items-center gap-2.5 text-left text-xs text-zinc-200 transition hover:text-white"
              >
                <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-zinc-200">
                  {u.category}
                </span>
                <span className="font-medium text-white group-hover:underline">
                  {u.title}
                </span>
                <span className="font-mono text-[10px] text-zinc-400">
                  · {fmt(u.date)}
                </span>
                <span className="ml-4 text-white/25" aria-hidden="true">
                  /
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Latest updates: newest first, scrolls inside a fixed-height panel so any number of updates fits.
function UpdatesFeed({ updates, demo, onSelect }) {
  const scrollable = updates.length > 2;
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm lg:col-span-7">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <Eyebrow className="mb-2">Journal & Notices</Eyebrow>
          <h2 className="text-3xl font-semibold text-zinc-950">
            Latest updates
          </h2>
        </div>
        {demo ? (
          <DemoBadge />
        ) : (
          <span className="rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 font-mono text-[10px] font-medium text-zinc-700">
            {updates.length} {updates.length === 1 ? "update" : "updates"}
          </span>
        )}
      </div>

      <div className="relative">
        <div
          tabIndex={0}
          role="region"
          aria-label="Latest updates, scrollable list"
          className="thin-scroll max-h-[18rem] divide-y divide-zinc-200 overflow-y-auto overscroll-contain rounded-xl pr-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/20"
        >
          {updates.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => onSelect(u)}
              className="group flex w-full items-start gap-4 py-4 text-left transition hover:bg-zinc-50/80 sm:items-center"
            >
              {u.image && (
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 sm:h-20 sm:w-24">
                  <img
                    src={u.image}
                    alt={u.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <time
                    dateTime={u.date}
                    className="font-mono text-[11px] text-zinc-500"
                  >
                    {fmt(u.date)}
                  </time>
                  <span className="rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 font-mono text-[10px] font-medium text-zinc-700">
                    {u.category}
                  </span>
                  {!u.demo && isRecent(u.date) && (
                    <span className="rounded-full bg-zinc-950 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-white">
                      New
                    </span>
                  )}
                </div>

                <h3 className="text-base font-semibold text-zinc-950 group-hover:underline sm:text-lg">
                  {u.title}
                </h3>

                {u.description && (
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-500">
                    {u.description}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
        {scrollable && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 rounded-b-xl bg-gradient-to-t from-white to-transparent"
          />
        )}
      </div>
      {scrollable && (
        <p className="mt-3 text-center text-[11px] text-zinc-400">
          Scroll for more updates
        </p>
      )}
    </div>
  );
}

const HERO_SLIDES = [
  {
    kind: "house",
    tag: "01 · Architectural Studio",
    caption:
      "Contemporary residential & commercial spaces crafted with precision.",
  },
  {
    kind: "interior",
    tag: "02 · Interior & Exterior",
    caption:
      "Refined materiality, daylight planning and bespoke spatial design.",
  },
  {
    kind: "skyline",
    tag: "03 · Engineering & Careers",
    caption:
      "Integrated structural engineering, EdTech learning and talent development.",
  },
];

const VERT = [
  {
    I: Building2,
    t: "Architectural Services",
    k: "house",
    to: "/architecture",
    cta: "Explore Architecture",
    d: "Planning, interior & exterior design, 3D visualization, structural engineering, Vastu and consultancy.",
  },
  {
    I: GraduationCap,
    t: "EdTech Platform",
    k: "learning",
    to: "/edtech",
    cta: "Explore EdTech",
    d: "Our digital learning ecosystem, delivered through the Classplus-powered Novacrest mobile app.",
  },
  {
    I: Briefcase,
    t: "Career Hub",
    k: "career",
    to: "/careers",
    cta: "Explore Careers",
    d: "Full-time roles, internships, GET programs, technical training, collaborations and guidance.",
  },
];

const FAQ = [
  [
    "What does Novacrest Developers do?",
    "Novacrest works across three areas: architectural services, an EdTech learning platform and a Career Hub that connects talent with opportunities.",
  ],
  [
    "How do I start an architectural project?",
    "Use the project enquiry form on the Architectural Services page. Share your requirement, location and a short description, and attach drawings or photos if you have them.",
  ],
  [
    "Where can I access the learning app?",
    "The learning platform runs as a mobile app powered by Classplus. Use the Google Play, App Store or Open Learning App buttons on the EdTech page.",
  ],
  [
    "How do I apply for an opportunity?",
    "Open the Career Hub, filter by category or location, pick an opportunity and complete the application form with your resume.",
  ],
  [
    "Are the projects and openings on this site live?",
    "Live data from our database is shown automatically; where a section has no published entries yet, demonstration entries are clearly labelled.",
  ],
];

export default function Home() {
  useSeo(
    "Home",
    "Novacrest Developers: architectural services, an EdTech learning platform and a Career Hub.",
  );
  const SITE = useSettings();
  const content = SITE.content;
  const { data: archServices } = useServices();
  const { data: projects, isFallback: projFallback } = useApi(
    getProjects,
    [],
    staticProjects.map((p) => ({ ...p, demo: true })),
  );
  const { data: updates, isFallback: updFallback } = useApi(
    getUpdates,
    [],
    staticUpdates.map((u) => ({ ...u, demo: true })),
  );

  const why = content.whyChoose?.length
    ? content.whyChoose.map((w) => [w.title, w.description])
    : whyChoose;
  const ABOUT = [
    ["Vision", content.about.vision, "blueprint"],
    ["Mission", content.about.mission, "skyline"],
    ["Values", content.about.values.join(", ") + ".", "interior"],
  ];

  const [slide, setSlide] = useState(0);
  const [cat, setCat] = useState("All");
  const [detail, setDetail] = useState(null);
  const [updateDetail, setUpdateDetail] = useState(null);
  const [ai, setAi] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setSlide((s) => (s + 1) % HERO_SLIDES.length),
      6000,
    );
    return () => clearInterval(id);
  }, []);

  // Auto-open the latest real update as an announcement pop-up once per session
  useEffect(() => {
    if (updFallback || !updates?.length) return;
    const latest = updates[0];
    const key = `nc_popup_${latest.id}`;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {
      /* ignore storage errors */
    }
    const timer = setTimeout(() => {
      setUpdateDetail(latest);
      try {
        sessionStorage.setItem(key, "1");
      } catch {
        /* ignore storage errors */
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [updates, updFallback]);

  const shown = projects.filter((p) => cat === "All" || p.category === cat);
  const currentHero = HERO_SLIDES[slide];

  const updateIdx = updateDetail
    ? updates.findIndex((u) => u.id === updateDetail.id)
    : -1;
  const stepUpdate = (dir) => {
    if (!updates?.length || updateIdx < 0) return;
    setUpdateDetail(
      updates[(updateIdx + dir + updates.length) % updates.length],
    );
  };

  return (
    <>
      {/* 1. FULL-BLEED LUXURY HERO CAROUSEL */}
      <section className="relative isolate flex min-h-[640px] flex-col justify-between overflow-hidden bg-zinc-950 pt-[70px] text-white lg:min-h-[90vh]">
        {HERO_SLIDES.map((s, idx) => (
          <div
            key={s.kind}
            className={`absolute inset-0 -z-20 transition-opacity duration-700 ${
              idx === slide ? "opacity-100" : "opacity-0"
            }`}
          >
            <Scene kind={s.kind} label={s.tag} className="h-full w-full" />
          </div>
        ))}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-zinc-950/45" />

        {/* TOP UPDATES TICKER */}
        <UpdatesTicker updates={updates} onSelect={setUpdateDetail} />

        <div className="container-x my-auto py-12">
          <div className="max-w-3xl">
            <span className="glass mb-6 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-100">
              <span className="h-2 w-2 rounded-full bg-white" />
              {currentHero.tag}
            </span>

            <h1 className="text-4xl font-semibold leading-[1.06] !text-white sm:text-6xl lg:text-7xl">
              {content.hero.title}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-200 sm:text-lg">
              {content.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#verticals" className="btn-gold">
                Explore Our Services
                <ArrowRight size={16} />
              </a>
              <LinkButton to="/contact" className="btn-ghost text-white">
                Connect With Us
              </LinkButton>
            </div>
          </div>
        </div>

        {/* Bottom Hero Controls + Stats Bar */}
        <div className="container-x pb-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-zinc-300">{currentHero.caption}</p>
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                {HERO_SLIDES.map((s, i) => (
                  <button
                    key={s.kind}
                    type="button"
                    aria-label={`Slide ${i + 1}`}
                    onClick={() => setSlide(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === slide
                        ? "w-8 bg-white"
                        : "w-2 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label="Previous hero slide"
                onClick={() =>
                  setSlide(
                    (s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length,
                  )
                }
                className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-zinc-950/50 text-white hover:bg-white hover:text-zinc-950"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                aria-label="Next hero slide"
                onClick={() => setSlide((s) => (s + 1) % HERO_SLIDES.length)}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-zinc-950/50 text-white hover:bg-white hover:text-zinc-950"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/15 bg-zinc-950/75 p-5 sm:grid-cols-4 sm:p-6">
            {[
              [3, "Business Verticals"],
              [archServices.length, "Architectural Services"],
              [careerAreas.length, "Career Pathways"],
              [1, "Learning App"],
            ].map(([n, l]) => (
              <div
                key={l}
                className="sm:border-l sm:border-white/10 sm:pl-6 sm:first:border-0 sm:first:pl-0"
              >
                <p className="font-display text-3xl font-semibold text-white sm:text-4xl">
                  <Count to={n} />
                </p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  {l}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. STUDIO PHILOSOPHY SPLIT */}
      <section className="section bg-white">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <Eyebrow className="mb-3">Our Philosophy</Eyebrow>
            <h2 className="text-4xl font-semibold sm:text-5xl">
              One company, three ways to build.
            </h2>
            <p className="mt-4 text-base leading-relaxed sm:text-lg">
              Novacrest connects architectural innovation, technology-enabled
              education and career development, so spaces, skills and
              opportunities grow together.
            </p>

            <div className="mt-8 flex flex-wrap gap-2" role="tablist">
              {ABOUT.map(([t], i) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={ai === i}
                  onClick={() => setAi(i)}
                  className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
                    ai === i
                      ? "bg-zinc-950 text-white"
                      : "border border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div
              key={ai}
              className="fade-up mt-6 rounded-2xl border border-zinc-200 bg-zinc-50 p-6"
            >
              <h3 className="text-2xl font-semibold text-zinc-950">
                {ABOUT[ai][0]}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 sm:text-base">
                {ABOUT[ai][1]}
              </p>
            </div>

            <Link to="/about" className="btn-navy mt-8">
              Explore Our Story
              <ArrowRight size={16} />
            </Link>
          </Reveal>

          <Reveal delay={80} className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-100 shadow-lg">
              <Scene
                kind={ABOUT[ai][2]}
                label={ABOUT[ai][0]}
                className="aspect-[4/3] w-full"
              />
              <div className="flex items-center justify-between border-t border-zinc-200 bg-white px-6 py-4">
                <span className="font-mono text-xs uppercase tracking-widest text-zinc-500">
                  Architecture · Education · Careers
                </span>
                <span className="font-mono text-xs font-semibold text-zinc-950">
                  Est. Novacrest
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. THREE BUSINESS VERTICALS (Editorial 3-Column Portrait Cards) */}
      <section id="verticals" className="section scroll-mt-16 bg-zinc-100">
        <div className="container-x">
          <Heading
            eyebrow="Business Verticals"
            title="Designed for spaces, learning & careers"
            intro="Three specialized divisions working together under one cohesive standard."
          />

          <div className="grid gap-6 md:grid-cols-3">
            {VERT.map((v, i) => (
              <Reveal key={v.t} delay={i * 60}>
                <Link
                  to={v.to}
                  className="group relative flex h-[440px] flex-col justify-end overflow-hidden rounded-3xl bg-zinc-900 p-7 text-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <Scene
                    kind={v.k}
                    label={v.t}
                    className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/45 to-transparent" />
                  <div className="relative">
                    <span className="mb-4 inline-grid h-11 w-11 place-items-center rounded-2xl bg-white text-zinc-950 shadow-md">
                      <v.I size={20} />
                    </span>
                    <h3 className="text-3xl font-semibold !text-white">
                      {v.t}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-200">
                      {v.d}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-white group-hover:underline">
                      {v.cta}
                      <ArrowUpRight size={14} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. ARCHITECTURAL SERVICES CAROUSEL */}
      <section className="section bg-white">
        <div className="container-x">
          <Heading
            eyebrow="Architecture Studio"
            title="Architectural services"
            intro="Six integrated design and engineering disciplines tailored to residential and commercial briefs."
          />

          <Carousel
            items={archServices}
            renderItem={(s, i) => (
              <Link
                to={`/architecture/${s.slug}`}
                className="arch-card group flex h-full flex-col overflow-hidden"
              >
                <div className="relative h-52 overflow-hidden bg-zinc-100">
                  {s.image ? (
                    <img
                      src={s.image}
                      alt={s.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <Scene
                      kind={svcKinds[i % svcKinds.length]}
                      label={s.title}
                      className="h-full w-full transition duration-500 group-hover:scale-105"
                    />
                  )}
                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 font-mono text-[10px] font-semibold text-zinc-900 shadow-sm">
                    0{i + 1}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-2xl font-semibold text-zinc-950">
                    {s.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600">
                    {s.desc}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(s.points || []).slice(0, 2).map((pt) => (
                      <span
                        key={pt}
                        className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-700"
                      >
                        {pt}
                      </span>
                    ))}
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-950 group-hover:underline">
                    View service <ArrowUpRight size={14} />
                  </span>
                </div>
              </Link>
            )}
          />
        </div>
      </section>

      {/* 5. WORKFLOW PROCESS BAND */}
      <section className="bg-zinc-950 py-24 text-white">
        <div className="container-x">
          <Heading
            eyebrow="Methodology"
            light
            title="How a project moves forward"
            intro="A structured four-stage workflow from initial discovery to handover."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ Icon, t, d }, i) => (
              <Reveal key={t} delay={i * 60}>
                <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-zinc-900/70 p-7">
                  <div className="mb-6 flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-zinc-950">
                      <Icon size={19} />
                    </span>
                    <span className="font-mono text-xs text-zinc-500">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="text-2xl font-semibold !text-white">{t}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                    {d}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PORTFOLIO CAROUSEL + FILTER */}
      <section className="section bg-zinc-100">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <Heading
              eyebrow="Selected Works"
              title="Featured projects & initiatives"
              intro={
                projFallback
                  ? "Sample entries shown until real portfolio items are published."
                  : "Selected architecture, interior and training initiatives."
              }
            />
          </div>

          <div className="mb-8 flex flex-wrap gap-2" role="tablist">
            {projectCategories.map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={cat === c}
                onClick={() => setCat(c)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  cat === c
                    ? "bg-zinc-950 text-white shadow-sm"
                    : "border border-zinc-300 bg-white text-zinc-700 hover:border-zinc-950"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <Carousel
            items={shown}
            renderItem={(p) => (
              <button
                type="button"
                onClick={() => setDetail(p)}
                className="group relative flex h-[390px] w-full flex-col justify-end overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-900 p-6 text-left text-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <Cover
                  p={p}
                  className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/35 to-transparent" />
                {p.demo && (
                  <div className="absolute left-5 top-5">
                    <DemoBadge />
                  </div>
                )}
                <div className="relative">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-300">
                    {p.category}
                  </span>
                  <h3 className="mt-1.5 text-2xl font-semibold !text-white">
                    {p.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-200">
                    {p.desc}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white group-hover:underline">
                    Inspect Project <ArrowUpRight size={14} />
                  </span>
                </div>
              </button>
            )}
          />
        </div>
      </section>

      {detail &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={detail.title}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/75 p-4 backdrop-blur-sm"
            onClick={() => setDetail(null)}
          >
            <div
              className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative shrink-0">
                <Cover p={detail} className="h-60 w-full" />
                <button
                  onClick={() => setDetail(null)}
                  aria-label="Close"
                  className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-zinc-950/75 text-white hover:bg-zinc-950"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="overflow-y-auto p-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="eyebrow">{detail.category}</span>
                  {detail.demo && <DemoBadge />}
                </div>
                <h3 className="mt-2 text-3xl font-semibold text-zinc-950">
                  {detail.title}
                </h3>
                {detail.location && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
                    <MapPin size={13} /> {detail.location}
                  </p>
                )}
                <p className="mt-4 text-sm leading-relaxed text-zinc-600">
                  {detail.desc}
                </p>
                {detail.technologiesOrServices?.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {detail.technologiesOrServices.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-800"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                <div className="mt-6 flex justify-end">
                  <button className="btn-navy" onClick={() => setDetail(null)}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* WIDE PROMO / AD SPOTLIGHT LIGHTBOX */}
      {updateDetail &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={updateDetail.title}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/85 p-4 backdrop-blur-md sm:p-6"
            onClick={() => setUpdateDetail(null)}
          >
            <div
              className={`fade-up relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-3xl border border-white/15 bg-white shadow-2xl ${
                updateDetail.image
                  ? "max-w-4xl md:grid md:grid-cols-12"
                  : "max-w-2xl"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Global Close Button */}
              <button
                type="button"
                onClick={() => setUpdateDetail(null)}
                aria-label="Close announcement"
                className="absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full bg-zinc-950/85 text-white shadow-lg ring-1 ring-white/25 transition hover:scale-105 hover:bg-zinc-950"
              >
                <X size={18} />
              </button>

              {updateDetail.image && (
                <div className="relative flex min-h-[240px] items-center justify-center bg-zinc-950 md:col-span-7 md:min-h-[460px]">
                  <img
                    src={updateDetail.image}
                    alt={updateDetail.title}
                    className="max-h-[45vh] w-full object-contain md:max-h-[82vh]"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-950 shadow">
                    {updateDetail.category}
                  </span>
                </div>
              )}

              <div
                className={`flex flex-col justify-between overflow-y-auto p-6 sm:p-8 ${
                  updateDetail.image ? "md:col-span-5 md:p-9" : ""
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 pr-10">
                    {!updateDetail.image && (
                      <span className="rounded-full bg-zinc-950 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-white">
                        {updateDetail.category}
                      </span>
                    )}
                    <time
                      dateTime={updateDetail.date}
                      className="font-mono text-xs text-zinc-500"
                    >
                      {fmt(updateDetail.date)}
                    </time>
                    {!updateDetail.demo && isRecent(updateDetail.date) && (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                        New Announcement
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-3xl font-semibold leading-tight text-zinc-950 sm:text-4xl">
                    {updateDetail.title}
                  </h3>

                  {updateDetail.description && (
                    <p className="mt-4 max-h-52 overflow-y-auto whitespace-pre-line pr-2 text-sm leading-relaxed text-zinc-600 sm:text-base">
                      {updateDetail.description}
                    </p>
                  )}
                </div>

                <div className="mt-8 space-y-4 border-t border-zinc-200 pt-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      to="/contact"
                      onClick={() => setUpdateDetail(null)}
                      className="btn-navy flex-1"
                    >
                      Enquire Now
                      <ArrowRight size={15} />
                    </Link>
                    <button
                      type="button"
                      className="btn-gold"
                      onClick={() => setUpdateDetail(null)}
                    >
                      Close
                    </button>
                  </div>

                  {updates.length > 1 && (
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-mono text-[11px] text-zinc-400">
                        Announcement {updateIdx + 1} of {updates.length}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Previous announcement"
                          onClick={() => stepUpdate(-1)}
                          className="grid h-9 w-9 place-items-center rounded-full border border-zinc-300 text-zinc-800 transition hover:border-zinc-950 hover:bg-zinc-950 hover:text-white"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <button
                          type="button"
                          aria-label="Next announcement"
                          onClick={() => stepUpdate(1)}
                          className="grid h-9 w-9 place-items-center rounded-full border border-zinc-300 text-zinc-800 transition hover:border-zinc-950 hover:bg-zinc-950 hover:text-white"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* 7. WHY CHOOSE NOVACREST (Clean 3x2 Bento Grid) */}
      <section className="section bg-white">
        <div className="container-x">
          <Heading
            eyebrow="Why Novacrest"
            title="Built on clarity, craft & execution"
            intro="Six pillars that define how we design, teach and connect talent."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {why.map(([t, d], i) => {
              const I = icons[i % icons.length];
              return (
                <Reveal key={t} delay={i * 45}>
                  <div className="arch-card flex h-full flex-col p-7">
                    <div className="mb-5 flex items-center justify-between">
                      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-zinc-100 text-zinc-900">
                        <I size={20} />
                      </span>
                      <span className="font-mono text-xs text-zinc-400">
                        0{i + 1}
                      </span>
                    </div>
                    <h3 className="text-2xl font-semibold text-zinc-950">
                      {t}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                      {d}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. EDTECH APP SHOWCASE */}
      <section className="bg-zinc-100 px-4 py-16 sm:px-8">
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 overflow-hidden rounded-3xl bg-zinc-950 p-8 text-white shadow-xl sm:p-14 lg:grid-cols-12">
          <Scene
            kind="learning"
            className="absolute inset-0 h-full w-full opacity-20"
          />
          <div className="relative lg:col-span-7">
            <Eyebrow light className="mb-3">
              EdTech Ecosystem
            </Eyebrow>
            <h2 className="text-4xl font-semibold !text-white sm:text-5xl">
              Learn on your phone, on your schedule.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-base">
              The Novacrest learning app brings courses and practical training
              into one mobile experience, powered by Classplus.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                "Curated technical & design courses",
                "Mobile-first learning experience",
                "Available on Android and iPhone",
              ].map((t) => (
                <li key={t} className="flex items-center gap-3 text-zinc-200">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-zinc-950">
                    <Check size={13} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <ExternalButton href={SITE.appLinks.playStore}>
                Google Play
              </ExternalButton>
              <ExternalButton
                href={SITE.appLinks.appStore}
                className="btn-ghost text-white"
              >
                App Store
              </ExternalButton>
              <LinkButton to="/edtech" className="btn-ghost text-white">
                Learn more
              </LinkButton>
            </div>
          </div>
          <div className="relative lg:col-span-5">
            <Phone3D />
          </div>
        </div>
      </section>

      {/* 9. CAREER HUB & LATEST UPDATES SPLIT */}
      <section className="section bg-zinc-100 pt-8">
        <div className="container-x grid gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm lg:col-span-5">
            <div>
              <Eyebrow className="mb-3">Career Hub</Eyebrow>
              <h2 className="text-3xl font-semibold text-zinc-950 sm:text-4xl">
                Find your next role or program
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                Explore openings across architecture, engineering, internships
                and training tracks.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {careerAreas.map((a) => (
                  <Link
                    key={a}
                    to="/careers"
                    className="rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-medium text-zinc-800 transition hover:border-zinc-950 hover:bg-white"
                  >
                    {a}
                  </Link>
                ))}
              </div>
            </div>
            <LinkButton
              to="/careers"
              className="btn-navy mt-8 w-full sm:w-auto"
            >
              Open Career Hub <ArrowRight size={16} />
            </LinkButton>
          </div>

          <UpdatesFeed
            updates={updates}
            demo={updFallback}
            onSelect={setUpdateDetail}
          />
        </div>
      </section>

      <Faq
        intro="Quick answers about our services, the app and applying."
        items={FAQ}
      />

      {/* 10. CLOSING CTA BANNER */}
      <section className="bg-white px-4 pb-16 sm:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-zinc-950 px-6 py-24 text-center text-white sm:px-14">
          <Scene
            kind="skyline"
            className="absolute inset-0 h-full w-full opacity-35"
          />
          <div className="absolute inset-0 bg-zinc-950/65" />
          <div className="relative">
            <Eyebrow light className="mb-4">
              Get Started
            </Eyebrow>
            <h2 className="mx-auto max-w-3xl text-4xl font-semibold !text-white sm:text-6xl">
              {content.cta.headline}
            </h2>
            <p className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-zinc-200">
              <a
                className="flex items-center gap-2 hover:text-white"
                href={`mailto:${SITE.email}`}
              >
                <Mail size={15} /> {SITE.email}
              </a>
              <a
                className="flex items-center gap-2 hover:text-white"
                href={SITE.phoneHref}
              >
                <Phone size={15} /> {SITE.phone}
              </a>
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <LinkButton to="/contact">Get in Touch</LinkButton>
              <a href="#verticals" className="btn-ghost text-white">
                Explore Services
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
