import { Link } from "react-router-dom";
import { Smartphone, BookOpen, Video } from "lucide-react";
import { FeatureGrid } from "../components/common/sections";
import useSeo from "../hooks/useSeo";
import Scene from "../components/common/Scene";
import { Phone3D } from "../components/common/fx";
import { useSettings } from "../context/SettingsContext";
import {
  Heading,
  ExternalButton,
  DemoBadge,
  Eyebrow,
} from "../components/common/ui";

const fallbackCourses = [
  {
    title: "Design Software",
    description:
      "Hands-on sessions in industry drafting, BIM and 3D visualization tools.",
  },
  {
    title: "Engineering Fundamentals",
    description:
      "Core structural and site engineering concepts for graduates and trainees.",
  },
  {
    title: "Career Readiness",
    description:
      "Portfolio building, resume preparation and workplace readiness skills.",
  },
];

export default function EdTech() {
  const SITE = useSettings();
  useSeo(
    "EdTech Platform",
    "Novacrest's digital learning ecosystem, delivered through our mobile learning app.",
  );
  const L = SITE.appLinks;
  const edtech = SITE.edtech || {};
  const courses = edtech.featuredCourses?.length
    ? edtech.featuredCourses
    : fallbackCourses;
  const isDemo = !edtech.featuredCourses?.length;

  return (
    <>
      <section className="relative isolate overflow-hidden bg-zinc-950 pb-24 pt-36 text-white md:pt-44">
        <Scene
          kind="learning"
          className="absolute inset-0 -z-20 h-full w-full opacity-40"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-zinc-950/95 via-zinc-950/80 to-zinc-950/45" />

        <div className="container-x relative grid items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Eyebrow light className="mb-4">
              Novacrest Learning Ecosystem
            </Eyebrow>
            <h1 className="text-4xl font-semibold !text-white sm:text-6xl lg:text-7xl">
              Learn on your phone, on your schedule.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-zinc-200 sm:text-lg">
              {edtech.description ||
                "Novacrest's learning platform brings structured courses and practical training into one mobile app."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/student-login" className="btn-gold">
                Student Login (Code: {SITE.lms?.organizationCode || "IEDOJF"})
              </Link>
              {L.openApp && (
                <ExternalButton
                  href={L.openApp}
                  className="btn-ghost text-white"
                >
                  Open Web Portal
                </ExternalButton>
              )}
              <ExternalButton
                href={L.appStore}
                className="btn-ghost text-white"
              >
                App Store (MyInstitute)
              </ExternalButton>
              <ExternalButton
                href={L.playStore}
                className="btn-ghost text-white"
              >
                Google Play
              </ExternalButton>
            </div>
          </div>
          <div className="lg:col-span-5">
            <Phone3D />
          </div>
        </div>
      </section>

      <section className="section bg-zinc-100">
        <div className="container-x rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm sm:p-12">
          <Heading
            eyebrow="Powered by Classplus / MyInstitute"
            title="About the learning ecosystem"
            intro="Courses, recorded lectures, mock tests and live sessions run inside our dedicated Classplus-powered MyInstitute LMS. Use Organization Code IEDOJF to sign in."
          />
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-x">
          <Heading
            eyebrow="Curriculum"
            title="Course and training highlights"
            intro={
              isDemo
                ? "Sample highlights. Configure featured courses anytime from Admin Settings."
                : "Featured learning tracks available on our app."
            }
          />
          <div className="grid gap-6 md:grid-cols-3">
            {courses.map((c, i) => (
              <article
                key={c.title}
                className="arch-card flex h-full flex-col p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-zinc-400">
                    0{i + 1}
                  </span>
                  {isDemo && <DemoBadge />}
                </div>
                <h3 className="mt-4 text-2xl font-semibold text-zinc-950">
                  {c.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                  {c.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FeatureGrid
        eyebrow="Platform Benefits"
        title="What the app offers"
        intro="Built for focused, practical learning on the move."
        bg="bg-zinc-100"
        items={[
          [
            Smartphone,
            "Mobile-first learning",
            "Study seamlessly from your Android phone or iPhone.",
          ],
          [
            BookOpen,
            "Courses and training",
            "Browse structured technical tracks and workshops in one place.",
          ],
          [
            Video,
            "Flexible access",
            "Revisit sessions, materials and assessments on your own schedule.",
          ],
        ]}
      />
    </>
  );
}
