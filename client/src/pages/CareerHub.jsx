import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  Search,
  FileText,
  Send,
  CheckCircle2,
  MapPin,
  Calendar,
  Briefcase,
  ArrowUpRight,
  Bell,
  GraduationCap,
  Megaphone,
  Users,
} from "lucide-react";
import { Process } from "../components/common/sections";
import useSeo from "../hooks/useSeo";
import PageHero from "../components/common/PageHero";
import Scene from "../components/common/Scene";
import { careerAreas } from "../data";
import useApi from "../hooks/useApi";
import {
  getOpportunities,
  getOpportunity,
} from "../services/opportunityService";
import { submitApplication } from "../services/applicationService";
import { Eyebrow } from "../components/common/ui";
import DynamicForm from "../components/forms/DynamicForm";
import { applicationFields } from "../components/forms/formConfigs";

const WHATSAPP_URL =
  "https://chat.whatsapp.com/BBL0KbwkKU0DJTsvaCK8y4?s=cl&p=a&iam=2";

/* Official WhatsApp glyph (inline SVG, works with any lucide-react version) */
const WhatsAppIcon = ({ size = 20, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const communityPerks = [
  { Icon: Bell, label: "Job openings" },
  { Icon: GraduationCap, label: "Internships" },
  { Icon: Users, label: "Training programs" },
  { Icon: Megaphone, label: "Recruitment drives" },
];

const fmt = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Open";

export default function CareerHub() {
  useSeo(
    "Career Hub",
    "Jobs, internships, graduate engineer trainee roles, training and career guidance from Novacrest.",
  );

  const { data, loading, error, reload } = useApi(() => getOpportunities(), []);

  const opportunities = data || [];
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [loc, setLoc] = useState("All");

  const locs = [
    "All",
    ...new Set(opportunities.map((o) => o.location).filter(Boolean)),
  ];

  const list = useMemo(
    () =>
      opportunities.filter(
        (o) =>
          (cat === "All" || o.category === cat) &&
          (loc === "All" || o.location === loc) &&
          (o.title + o.desc).toLowerCase().includes(q.toLowerCase()),
      ),
    [opportunities, q, cat, loc],
  );

  return (
    <>
      <PageHero
        eyebrow="Talent & Opportunities"
        kind="career"
        title="Career Hub"
        text="Explore full-time roles, internships, trainee pathways, training programs and career guidance."
      >
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <a href="#opportunities" className="btn-gold justify-center">
            Browse opportunities
            <ArrowUpRight size={15} />
          </a>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-black/20 transition duration-200 hover:-translate-y-0.5 hover:brightness-105"
          >
            <WhatsAppIcon size={18} />
            Join WhatsApp Community
          </a>
        </div>
      </PageHero>

      {/* Opportunities Section */}
      <section id="opportunities" className="section scroll-mt-20 bg-zinc-100">
        <div className="container-x">
          <div className="mb-8 grid grid-cols-1 gap-3 rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm sm:mb-10 sm:p-4 md:grid-cols-3">
            <label className="relative block min-w-0">
              <span className="sr-only">Search opportunities</span>
              <Search
                className="absolute left-3.5 top-3 text-zinc-400"
                size={16}
              />
              <input
                className="input w-full min-w-0 bg-zinc-50 pl-10 focus:bg-white"
                placeholder="Search role, keyword…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>

            <label className="block min-w-0">
              <span className="sr-only">Category</span>
              <select
                className="input w-full min-w-0 bg-zinc-50 focus:bg-white"
                value={cat}
                onChange={(e) => setCat(e.target.value)}
              >
                {["All", ...careerAreas].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>

            <label className="block min-w-0">
              <span className="sr-only">Location</span>
              <select
                className="input w-full min-w-0 bg-zinc-50 focus:bg-white"
                value={loc}
                onChange={(e) => setLoc(e.target.value)}
              >
                {locs.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-64 animate-pulse rounded-2xl border border-zinc-200 bg-white"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center text-red-700 sm:p-10">
              <p>{error}</p>
              <button className="btn-navy mt-4" onClick={reload}>
                Try again
              </button>
            </div>
          ) : list.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-8 text-center sm:p-12">
              <p className="text-base font-medium text-zinc-700">
                No opportunities match your filters.
              </p>
              <button
                className="btn-navy mt-5"
                onClick={() => {
                  setQ("");
                  setCat("All");
                  setLoc("All");
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((o) => (
                <article
                  key={o.id}
                  className="arch-card flex h-full min-w-0 flex-col p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-700">
                      {o.category}
                    </span>

                    {o.employmentType &&
                      o.employmentType !== "Not applicable" && (
                        <span className="text-xs font-medium text-zinc-500">
                          {o.employmentType}
                        </span>
                      )}
                  </div>

                  <h2 className="mt-4 break-words text-xl font-semibold text-zinc-950 sm:text-2xl">
                    {o.title}
                  </h2>

                  <p className="mt-2 line-clamp-3 flex-1 break-words text-sm leading-relaxed text-zinc-600">
                    {o.desc}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
                    <span className="flex items-center gap-1">
                      <MapPin size={13} /> {o.location}
                    </span>

                    <span className="flex items-center gap-1">
                      <Calendar size={13} />
                      {o.deadline ? (
                        <>
                          Apply by{" "}
                          <time dateTime={o.deadline}>{fmt(o.deadline)}</time>
                        </>
                      ) : (
                        "Rolling intake"
                      )}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-col gap-2.5 min-[400px]:flex-row">
                    <Link
                      className="btn-gold flex-1 !px-4 !py-2.5 text-xs"
                      to={`/careers/${o.id}`}
                    >
                      View details
                    </Link>

                    <Link
                      className="btn-navy flex-1 !px-4 !py-2.5 text-xs"
                      to={`/careers/${o.id}#apply`}
                    >
                      Apply Now <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* WhatsApp Community Section */}
      <section className="bg-white py-12 sm:py-16 md:py-20">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-emerald-50 p-6 shadow-sm sm:p-10 lg:p-12">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#25D366]/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-emerald-200/30 blur-3xl" />

            <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              {/* Left: message */}
              <div className="min-w-0 text-center lg:col-span-7 lg:text-left">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#25D366] text-white shadow-lg shadow-emerald-600/25 sm:h-20 sm:w-20 lg:mx-0">
                  <WhatsAppIcon size={38} />
                </span>

                <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  NovaCrest WhatsApp Community
                </p>

                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl md:text-4xl">
                  Stay Connected. Stay Ahead.
                </h2>

                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-600 md:text-base lg:mx-0">
                  Join our WhatsApp community to get the latest openings and
                  updates from NovaCrest Developers, straight on your phone.
                </p>
              </div>

              {/* Right: perks + button */}
              <div className="min-w-0 lg:col-span-5">
                <ul className="grid grid-cols-2 gap-3">
                  {communityPerks.map(({ Icon, label }) => (
                    <li
                      key={label}
                      className="flex min-w-0 items-center gap-2.5 rounded-xl border border-emerald-100 bg-white px-3 py-3 text-xs font-medium text-zinc-800 shadow-sm sm:text-sm"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-100 text-emerald-700">
                        <Icon size={16} />
                      </span>
                      <span className="min-w-0 break-words leading-tight">
                        {label}
                      </span>
                    </li>
                  ))}
                </ul>

                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#128C7E] px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-emerald-700/25 transition duration-300 hover:-translate-y-0.5 hover:bg-[#0e7569]"
                >
                  <WhatsAppIcon size={20} />
                  Join WhatsApp Community
                  <ArrowUpRight size={16} />
                </a>

                <p className="mt-3 text-center text-xs text-zinc-500">
                  Opens in WhatsApp
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hiring Process */}
      <Process
        eyebrow="Hiring Process"
        title="How to apply"
        intro="Four simple steps to submit your profile."
        bg="bg-white"
        steps={[
          {
            Icon: Search,
            t: "Browse",
            d: "Search or filter by category and location.",
          },
          {
            Icon: FileText,
            t: "Review",
            d: "Read the role scope, eligibility and deadline.",
          },
          {
            Icon: Send,
            t: "Apply",
            d: "Complete the form and attach your resume.",
          },
          {
            Icon: CheckCircle2,
            t: "Follow up",
            d: "Watch your email for status notifications.",
          },
        ]}
      />
    </>
  );
}

export function OpportunityDetail() {
  const { id } = useParams();
  const { hash } = useLocation();

  const { data: o, loading, error } = useApi(() => getOpportunity(id), [id]);

  const { data: all } = useApi(() => getOpportunities(), []);

  useSeo(o?.title || "Opportunity", o?.desc || "Career opportunity");

  // Scroll to #apply after the content has loaded (the browser can't do it
  // on its own because the target doesn't exist until the data arrives).
  useEffect(() => {
    if (hash === "#apply" && o) {
      const el = document.getElementById("apply");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [hash, o]);

  if (loading)
    return (
      <section className="section pt-32 sm:pt-40">
        <div className="container-x">Loading…</div>
      </section>
    );

  if (error || !o) {
    return (
      <section className="section pt-32 sm:pt-40">
        <div className="container-x">
          <p>{error || "Opportunity not found."}</p>
          <Link to="/careers" className="btn-navy mt-6">
            Back to Career Hub
          </Link>
        </div>
      </section>
    );
  }

  const list = all?.length ? all : [o];

  const Block = ({ t, items }) =>
    items?.length ? (
      <div className="mt-6">
        <h3 className="text-lg font-semibold text-zinc-950 sm:text-xl">{t}</h3>
        <ul className="mt-2.5 list-disc space-y-1.5 break-words pl-5 text-sm leading-relaxed text-zinc-600">
          {items.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
    ) : null;

  return (
    <>
      <section className="relative overflow-hidden bg-zinc-950 pb-12 pt-28 text-white sm:pb-20 sm:pt-36">
        <Scene
          kind="career"
          className="absolute inset-0 h-full w-full opacity-35"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/85 to-zinc-950/40" />

        <div className="container-x relative">
          <Link to="/careers" className="eyebrow-light hover:underline">
            ← All opportunities
          </Link>

          <h1 className="mt-4 break-words text-3xl font-semibold !text-white sm:text-5xl lg:text-6xl">
            {o.title}
          </h1>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-zinc-300">
            <span className="flex items-center gap-1.5">
              <Briefcase size={15} /> {o.category}
            </span>

            <span className="flex items-center gap-1.5">
              <MapPin size={15} /> {o.location}
            </span>

            {o.deadline && (
              <span className="flex items-center gap-1.5">
                <Calendar size={15} /> Apply by {fmt(o.deadline)}
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="section bg-zinc-100">
        <div className="container-x grid grid-cols-1 gap-6 sm:gap-10 lg:grid-cols-12">
          <div className="min-w-0 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-5">
            <Eyebrow className="mb-3">Role Overview</Eyebrow>

            <p className="break-words text-base leading-relaxed text-zinc-700">
              {o.desc}
            </p>

            {o.qualification && (
              <p className="mt-5 break-words text-sm">
                <b>Qualification:</b> {o.qualification}
              </p>
            )}

            {o.eligibility && (
              <p className="mt-2 break-words text-sm">
                <b>Eligibility:</b> {o.eligibility}
              </p>
            )}

            <Block t="Responsibilities" items={o.responsibilities} />
            <Block t="Requirements" items={o.requirements} />
          </div>

          <div id="apply" className="min-w-0 scroll-mt-28 lg:col-span-7">
            <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-9">
              {o.isOpen ? (
                <>
                  <h2 className="mb-5 text-2xl font-semibold text-zinc-950 sm:mb-6 sm:text-3xl">
                    Submit your application
                  </h2>

                  <DynamicForm
                    type="career-application"
                    fields={applicationFields(list)}
                    submitFn={submitApplication(list)}
                    initial={{ opportunity: o.title }}
                    submitLabel="Submit application"
                    successText="Thank you. Your application has been received."
                  />
                </>
              ) : (
                <p className="text-base font-medium text-zinc-700">
                  Applications for this opportunity are now closed.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
