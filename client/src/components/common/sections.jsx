import { useState } from "react";
import {
  ChevronDown,
  Compass,
  PencilRuler,
  HardHat,
  KeyRound,
} from "lucide-react";
import { Reveal } from "./fx";
import { Heading } from "./ui";

export const STEPS = [
  {
    Icon: Compass,
    t: "Discover",
    d: "We listen to your goals, your site and your requirements before anything is drawn.",
  },
  {
    Icon: PencilRuler,
    t: "Design",
    d: "Concepts, plans and 3D views take shape, and we refine them with you.",
  },
  {
    Icon: HardHat,
    t: "Develop",
    d: "Engineering, detailing and coordination turn the design into buildable information.",
  },
  {
    Icon: KeyRound,
    t: "Deliver",
    d: "Guided execution and handover support to take the project across the line.",
  },
];

export function Process({
  eyebrow = "Methodology",
  title = "How we work",
  intro,
  steps = STEPS,
  bg = "bg-zinc-100",
}) {
  return (
    <section className={`section ${bg}`}>
      <div className="container-x">
        <Reveal>
          <Heading eyebrow={eyebrow} title={title} intro={intro} />
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ Icon, t, d }, i) => (
            <Reveal key={t} delay={i * 60}>
              <div className="arch-card flex h-full flex-col p-7">
                <div className="mb-6 flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-zinc-950 text-white">
                    <Icon size={20} />
                  </span>
                  <span className="font-mono text-xs font-medium text-zinc-400">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="text-2xl font-semibold text-zinc-950">{t}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                  {d}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeatureGrid({
  eyebrow = "Capabilities",
  title,
  intro,
  items,
  bg = "bg-zinc-100",
}) {
  return (
    <section className={`section ${bg}`}>
      <div className="container-x">
        <Reveal>
          <Heading eyebrow={eyebrow} title={title} intro={intro} />
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(([Icon, t, d], i) => (
            <Reveal key={t} delay={i * 55}>
              <div className="arch-card group flex h-full flex-col p-7">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-zinc-100 text-zinc-900 transition-colors group-hover:bg-zinc-950 group-hover:text-white">
                  <Icon size={20} />
                </span>
                <h3 className="mt-5 text-2xl font-semibold text-zinc-950">
                  {t}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                  {d}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq({
  eyebrow = "Questions",
  title = "Frequently asked questions",
  intro,
  items,
}) {
  const [open, setOpen] = useState(0);
  return (
    <section className="section bg-white">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <Heading eyebrow={eyebrow} title={title} intro={intro} />
        </Reveal>
        <div className="space-y-3 lg:col-span-7">
          {items.map(([q, a], i) => (
            <Reveal key={q} delay={i * 35}>
              <div
                className={`rounded-2xl border bg-zinc-50 transition-all ${
                  open === i
                    ? "border-zinc-950 bg-white shadow-sm"
                    : "border-zinc-200 hover:border-zinc-300"
                }`}
              >
                <button
                  className="flex w-full items-center justify-between gap-4 p-5 text-left text-base font-semibold text-zinc-950"
                  aria-expanded={open === i}
                  onClick={() => setOpen(open === i ? -1 : i)}
                >
                  <span>{q}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 transition-transform duration-200 ${open === i ? "rotate-180 text-zinc-950" : "text-zinc-400"}`}
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows] duration-200 ${open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 text-sm leading-relaxed text-zinc-600">
                      {a}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
