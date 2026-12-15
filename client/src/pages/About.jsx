import { ArrowRight } from "lucide-react";
import { Process } from "../components/common/sections";
import useSeo from "../hooks/useSeo";
import PageHero from "../components/common/PageHero";
import Scene from "../components/common/Scene";
import { Heading, LinkButton, Eyebrow } from "../components/common/ui";
import { useSettings } from "../context/SettingsContext";
import { Reveal } from "../components/common/fx";

const valueNotes = {
  Integrity: "Honest work, transparent timelines and clear communication.",
  Craftsmanship:
    "Attention to structural and visual detail in every deliverable.",
  Learning: "Curiosity and continuous technical improvement.",
  Growth: "Measurable progress for clients, students and careers alike.",
};

export default function About() {
  useSeo(
    "About Us",
    "Learn about Novacrest Developers, our vision, mission, values and three business verticals.",
  );
  const { content } = useSettings();
  const about = content.about;

  return (
    <>
      <PageHero
        eyebrow="Who We Are"
        kind="blueprint"
        title="Designing spaces, skills and careers."
        text={
          about.overview ||
          "Novacrest Developers brings architecture, technology-enabled education and career development under one roof."
        }
      />

      <section className="section bg-zinc-100">
        <div className="container-x grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            {[
              ["01 · Vision", "Our Vision", about.vision],
              ["02 · Mission", "Our Mission", about.mission],
            ].map(([tag, title, body]) => (
              <Reveal key={title}>
                <div className="arch-card p-8">
                  <Eyebrow className="mb-3">{tag}</Eyebrow>
                  <h2 className="text-3xl font-semibold text-zinc-950">
                    {title}
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-zinc-600">
                    {body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={80} className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-lg">
              <Scene
                kind="facade"
                label="Architectural detail"
                className="aspect-[4/3] w-full"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-x">
          <Heading
            eyebrow="Principles"
            title="Core values"
            intro="The standards that anchor every project, course and career initiative."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(about.values || []).map((v, i) => (
              <Reveal key={v} delay={i * 50}>
                <div className="arch-card flex h-full flex-col p-7">
                  <span className="font-mono text-xs text-zinc-400">
                    0{i + 1}
                  </span>
                  <h3 className="mt-3 text-2xl font-semibold text-zinc-950">
                    {v}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                    {valueNotes[v] || "Built into every stage of our delivery."}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-zinc-100 px-4 py-12 sm:px-8">
        <div className="container-x rounded-3xl bg-zinc-950 p-8 text-white sm:p-14">
          <Heading
            eyebrow="Ecosystem"
            light
            title="Three verticals, one approach"
            intro="We start from the person or project at the centre, apply the right expertise and technology, and aim for a result that lasts."
          />
          <div className="flex flex-wrap gap-3">
            <LinkButton to="/architecture" className="btn-gold">
              Architectural Services <ArrowRight size={15} />
            </LinkButton>
            <LinkButton to="/edtech" className="btn-ghost text-white">
              EdTech Platform
            </LinkButton>
            <LinkButton to="/careers" className="btn-ghost text-white">
              Career Hub
            </LinkButton>
            <LinkButton to="/contact" className="btn-ghost text-white">
              Contact Us
            </LinkButton>
          </div>
        </div>
      </section>

      <Process
        title="Our approach"
        intro="The same four steps guide our work in every vertical."
        bg="bg-white"
      />
    </>
  );
}
