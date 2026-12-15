import { Link, useParams, Navigate } from "react-router-dom";
import { ArrowUpRight, Check, MapPin } from "lucide-react";
import { Process } from "../components/common/sections";
import useSeo from "../hooks/useSeo";
import PageHero from "../components/common/PageHero";
import Scene from "../components/common/Scene";
import { Reveal } from "../components/common/fx";
import { projects as staticProjects } from "../data";
import useApi from "../hooks/useApi";
import useServices from "../hooks/useServices";
import { getProjects } from "../services/contentService";
import { submitEnquiry } from "../services/enquiryService";
import {
  Heading,
  PlaceholderImage,
  DemoBadge,
  Eyebrow,
  Carousel,
} from "../components/common/ui";
import DynamicForm from "../components/forms/DynamicForm";
import { enquiryFields } from "../components/forms/formConfigs";

const Enquiry = ({ initial, services }) => (
  <section id="enquiry" className="section bg-white">
    <div className="container-x grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <Heading
          eyebrow="Project Brief"
          title="Start a project enquiry"
          intro="Tell us about your site, timeline and scope. Our architectural and engineering team will respond promptly."
        />
      </div>
      <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-7 sm:p-9 lg:col-span-7">
        <DynamicForm
          type="architecture-enquiry"
          fields={enquiryFields(services)}
          submitFn={submitEnquiry}
          initial={initial}
          submitLabel="Send enquiry"
          successText="Thank you. Your enquiry has been received."
        />
      </div>
    </div>
  </section>
);

export default function Architecture() {
  const { data: archServices } = useServices();
  const { data: projects, isFallback } = useApi(
    getProjects,
    [],
    staticProjects.map((p) => ({ ...p, demo: true })),
  );
  useSeo(
    "Architectural Services",
    "Architectural planning, interior and exterior design, visualization, structural engineering, Vastu and consultancy.",
  );

  return (
    <>
      <PageHero
        eyebrow="Architecture & Engineering"
        kind="house"
        title="Architecture that begins with how you live and work."
        text="Planning, interior & exterior design, 3D visualization, structural engineering and consultancy under one roof."
      >
        <a href="#enquiry" className="btn-gold mt-8">
          Start an enquiry
          <ArrowUpRight size={16} />
        </a>
      </PageHero>

      <section className="section bg-zinc-100">
        <div className="container-x">
          <Heading
            eyebrow="Disciplines"
            title="What we do"
            intro="Connected architectural and engineering services from initial concept to site delivery."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {archServices.map((s, i) => (
              <Reveal key={s.slug} delay={i * 55}>
                <Link
                  to={`/architecture/${s.slug}`}
                  className="arch-card group flex h-full flex-col overflow-hidden"
                >
                  <div className="relative h-52 overflow-hidden bg-zinc-200">
                    {s.image ? (
                      <img
                        src={s.image}
                        alt={s.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <Scene
                        kind={
                          [
                            "house",
                            "interior",
                            "blueprint",
                            "facade",
                            "skyline",
                            "site",
                          ][i % 6]
                        }
                        className="h-full w-full transition duration-500 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 font-mono text-[10px] font-semibold text-zinc-900">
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
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-950 group-hover:underline">
                      Explore service <ArrowUpRight size={14} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-x">
          <Heading
            eyebrow="Selected Works"
            title="Featured architectural projects"
            intro={
              isFallback
                ? "Sample entries until real projects are supplied."
                : "Selected work from our portfolio."
            }
          />
          <Carousel
            items={projects}
            renderItem={(p) => (
              <article className="arch-card flex h-full flex-col overflow-hidden p-4">
                {p.image ? (
                  <img
                    src={p.image}
                    alt={p.title}
                    loading="lazy"
                    className="aspect-[4/3] w-full rounded-2xl object-cover"
                  />
                ) : (
                  <PlaceholderImage label={p.title} />
                )}
                <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      {p.category}
                    </span>
                    {p.demo && <DemoBadge />}
                  </div>
                  <h3 className="mt-1.5 text-2xl font-semibold text-zinc-950">
                    {p.title}
                  </h3>
                  {p.location && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-zinc-500">
                      <MapPin size={12} /> {p.location}
                    </p>
                  )}
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600">
                    {p.desc}
                  </p>
                </div>
              </article>
            )}
          />
        </div>
      </section>

      <Process
        title="From brief to handover"
        intro="What to expect once you send an enquiry."
        bg="bg-zinc-100"
      />
      <Enquiry services={archServices} />
    </>
  );
}

export function ServiceDetail() {
  const { slug } = useParams();
  const { data: archServices, loading } = useServices();
  const s = archServices.find((x) => x.slug === slug);
  useSeo(s?.title || "Service", s?.desc || "Architectural service");

  if (loading && !s) return null;
  if (!s) return <Navigate to="/architecture" replace />;

  return (
    <>
      <section className="relative overflow-hidden bg-zinc-950 pb-20 pt-36 text-white">
        <Scene
          kind="blueprint"
          className="absolute inset-0 h-full w-full opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/85 to-zinc-950/40" />
        <div className="container-x relative">
          <Link to="/architecture" className="eyebrow-light hover:underline">
            ← All architectural services
          </Link>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold !text-white sm:text-6xl">
            {s.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            {s.fullDescription || s.desc}
          </p>
        </div>
      </section>

      <section className="section bg-zinc-100">
        <div className="container-x">
          <Eyebrow className="mb-3">Scope</Eyebrow>
          <Heading title="What's included" />
          <ul className="grid gap-5 sm:grid-cols-3">
            {(s.points || []).map((p, i) => (
              <li key={p} className="arch-card flex items-start gap-3 p-6">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-zinc-950 text-white">
                  <Check size={14} />
                </span>
                <div>
                  <span className="font-mono text-[10px] text-zinc-400">
                    0{i + 1}
                  </span>
                  <p className="font-medium text-zinc-950">{p}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Enquiry initial={{ service: s.title }} services={archServices} />
    </>
  );
}
