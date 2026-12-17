import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Search,
  FileText,
  Send,
  CheckCircle2,
  MapPin,
  Calendar,
  Briefcase,
  ArrowUpRight,
  MessageCircle,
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
      />

      {/* Opportunities Section */}
      <section className="section bg-zinc-100">
        <div className="container-x">
          <div className="mb-10 grid gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm md:grid-cols-3">
            <label className="relative">
              <span className="sr-only">Search opportunities</span>
              <Search
                className="absolute left-3.5 top-3 text-zinc-400"
                size={16}
              />
              <input
                className="input bg-zinc-50 pl-10 focus:bg-white"
                placeholder="Search role, keyword…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>

            <label>
              <span className="sr-only">Category</span>
              <select
                className="input bg-zinc-50 focus:bg-white"
                value={cat}
                onChange={(e) => setCat(e.target.value)}
              >
                {["All", ...careerAreas].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>

            <label>
              <span className="sr-only">Location</span>
              <select
                className="input bg-zinc-50 focus:bg-white"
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
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-64 animate-pulse rounded-2xl border border-zinc-200 bg-white"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-10 text-center text-red-700">
              <p>{error}</p>
              <button className="btn-navy mt-4" onClick={reload}>
                Try again
              </button>
            </div>
          ) : list.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-12 text-center">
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
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((o) => (
                <article
                  key={o.id}
                  className="arch-card flex h-full flex-col p-6"
                >
                  <div className="flex items-center justify-between gap-2">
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

                  <h2 className="mt-4 text-2xl font-semibold text-zinc-950">
                    {o.title}
                  </h2>

                  <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-zinc-600">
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

                  <div className="mt-5 flex gap-2.5">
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
      <section className="bg-white py-16 md:py-20">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-3xl border border-green-200 bg-gradient-to-br from-green-50 via-white to-green-50 p-8 shadow-sm md:p-12">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-green-100/60 blur-3xl" />

            <div className="relative z-10 flex flex-col items-center gap-8 text-center md:flex-row md:justify-between md:text-left">
              <div className="max-w-2xl">
                <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-green-700">
                  <MessageCircle size={14} />
                  NovaCrest Community
                </span>

                <h2 className="text-3xl font-semibold tracking-tight text-zinc-950 md:text-4xl">
                  Stay Connected. Stay Ahead.
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-zinc-600 md:text-base">
                  Join our WhatsApp community to stay updated on the latest job
                  openings, internships, training programs, recruitment drives
                  and career opportunities from NovaCrest Developers.
                </p>
              </div>

              <a
                href="https://chat.whatsapp.com/BBL0KbwkKU0DJTsvaCK8y4?s=cl&p=a&iam=2"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-green-600 px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-green-600/20 transition duration-300 hover:-translate-y-1 hover:bg-green-700"
              >
                <MessageCircle size={19} />
                Join WhatsApp Community
                <ArrowUpRight size={16} />
              </a>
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

  const { data: o, loading, error } = useApi(() => getOpportunity(id), [id]);

  const { data: all } = useApi(() => getOpportunities(), []);

  useSeo(o?.title || "Opportunity", o?.desc || "Career opportunity");

  if (loading)
    return (
      <section className="section pt-40">
        <div className="container-x">Loading…</div>
      </section>
    );

  if (error || !o) {
    return (
      <section className="section pt-40">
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
        <h3 className="text-xl font-semibold text-zinc-950">{t}</h3>
        <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-zinc-600">
          {items.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
    ) : null;

  return (
    <>
      <section className="relative overflow-hidden bg-zinc-950 pb-20 pt-36 text-white">
        <Scene
          kind="career"
          className="absolute inset-0 h-full w-full opacity-35"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/85 to-zinc-950/40" />

        <div className="container-x relative">
          <Link to="/careers" className="eyebrow-light hover:underline">
            ← All opportunities
          </Link>

          <h1 className="mt-4 text-4xl font-semibold !text-white sm:text-6xl">
            {o.title}
          </h1>

          <div className="mt-4 flex flex-wrap gap-4 text-sm text-zinc-300">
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

      <section className="section bg-zinc-100" id="apply">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm lg:col-span-5">
            <Eyebrow className="mb-3">Role Overview</Eyebrow>

            <p className="text-base leading-relaxed text-zinc-700">{o.desc}</p>

            {o.qualification && (
              <p className="mt-5 text-sm">
                <b>Qualification:</b> {o.qualification}
              </p>
            )}

            {o.eligibility && (
              <p className="mt-2 text-sm">
                <b>Eligibility:</b> {o.eligibility}
              </p>
            )}

            <Block t="Responsibilities" items={o.responsibilities} />
            <Block t="Requirements" items={o.requirements} />
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm sm:p-9">
              {o.isOpen ? (
                <>
                  <h2 className="mb-6 text-3xl font-semibold text-zinc-950">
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
