import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Smartphone,
  BookOpen,
  Video,
  GraduationCap,
  PlayCircle,
  ClipboardCheck,
  Radio,
  Download,
  KeyRound,
  CheckCircle2,
  ArrowRight,
  ArrowUpRight,
  PenTool,
  Ruler,
  Briefcase,
  Globe,
} from "lucide-react";
import useSeo from "../hooks/useSeo";
import Scene from "../components/common/Scene";
import { Phone3D, Reveal } from "../components/common/fx";
import { useSettings } from "../context/SettingsContext";
import {
  Heading,
  ExternalButton,
  DemoBadge,
  Eyebrow,
} from "../components/common/ui";

/* ------------------------------------------------------------------ */
/* Images (Unsplash)                                                   */
/* ------------------------------------------------------------------ */

const unsplash = (id, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const IMAGES = {
  hero: unsplash("photo-1522202176988-66273c2fd55f", 1920),
  about: unsplash("photo-1513258496099-48168024aec0", 1200),
  mobile: unsplash("photo-1488190211105-8b0e65b80b4e", 1200),
  cta: unsplash("photo-1524178232363-1fb2b075b655", 1920),
  courses: [
    unsplash("photo-1503387762-592deb58ef4e", 900),
    unsplash("photo-1504307651254-35680f356dfd", 900),
    unsplash("photo-1521737604893-d14cc237f11d", 900),
  ],
};

/* Image with a graceful fallback if a photo fails to load */
function SafeImg({ src, alt, className = "" }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${className} bg-gradient-to-br from-zinc-700 via-zinc-800 to-zinc-950`}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Store icons + badges                                                */
/* ------------------------------------------------------------------ */

const GooglePlayIcon = ({ size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className="shrink-0"
    aria-hidden="true"
  >
    <path d="M4.2 2.3 13.2 12l-9 9.7z" fill="#00A0FF" />
    <path d="M4.2 2.3 15.6 9.1 13.2 12z" fill="#00F076" />
    <path d="M15.6 9.1 20.5 12l-4.9 2.9-2.4-2.9z" fill="#FFD400" />
    <path d="M13.2 12l2.4 2.9L4.2 21.7z" fill="#FF3A44" />
  </svg>
);

const AppStoreIcon = ({ size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className="shrink-0"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="appstore-grad-edtech" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2AC9FA" />
        <stop offset="1" stopColor="#1275F0" />
      </linearGradient>
    </defs>
    <rect width="24" height="24" rx="5.5" fill="url(#appstore-grad-edtech)" />
    <path
      d="M12 5.8 8.2 12.6M12 5.8l3.8 6.8M6.4 16.6h11.2M9.2 12.6h2.6"
      stroke="#fff"
      strokeWidth="1.8"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);

/* Glass-style badge for use on dark / photo backgrounds */
function StoreBadge({ href, Icon, small, big }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex w-full items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-left text-white backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:bg-white/20 sm:w-auto"
    >
      <Icon size={28} />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="text-[10px] uppercase tracking-wide text-zinc-300">
          {small}
        </span>
        <span className="truncate text-sm font-semibold">{big}</span>
      </span>
    </a>
  );
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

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

const COURSE_ICONS = [PenTool, Ruler, Briefcase, GraduationCap];

const highlights = [
  {
    Icon: Radio,
    title: "Live sessions",
    text: "Learn with mentors in real time.",
  },
  {
    Icon: PlayCircle,
    title: "Recorded lectures",
    text: "Rewatch any class, any time.",
  },
  {
    Icon: ClipboardCheck,
    title: "Mock tests",
    text: "Practice and track your progress.",
  },
  {
    Icon: BookOpen,
    title: "Study materials",
    text: "Notes and resources in one place.",
  },
];

const benefits = [
  {
    Icon: Smartphone,
    title: "Mobile-first learning",
    text: "Study seamlessly from your Android phone or iPhone.",
  },
  {
    Icon: BookOpen,
    title: "Courses and training",
    text: "Browse structured technical tracks and workshops in one place.",
  },
  {
    Icon: Video,
    title: "Flexible access",
    text: "Revisit sessions, materials and assessments on your own schedule.",
  },
];

/* ------------------------------------------------------------------ */

export default function EdTech() {
  const SITE = useSettings();
  useSeo(
    "EdTech Platform",
    "Novacrest's digital learning ecosystem, delivered through our mobile learning app.",
  );

  const L = SITE.appLinks || {};
  const edtech = SITE.edtech || {};
  const orgCode = SITE.lms?.organizationCode || "IEDOJF";
  const courses = edtech.featuredCourses?.length
    ? edtech.featuredCourses
    : fallbackCourses;
  const isDemo = !edtech.featuredCourses?.length;

  const steps = [
    {
      Icon: Download,
      title: "Get the app",
      text: "Install MyInstitute from the App Store or Google Play, or open the web portal.",
    },
    {
      Icon: KeyRound,
      title: `Enter code ${orgCode}`,
      text: "Use our Organization Code to connect straight to the Novacrest learning portal.",
    },
    {
      Icon: CheckCircle2,
      title: "Verify and start",
      text: "Sign in with your mobile number and OTP, then open your courses.",
    },
  ];

  return (
    <>
      {/* ---------------------------------------------------------- */}
      {/* Hero                                                        */}
      {/* ---------------------------------------------------------- */}
      <section className="relative isolate overflow-hidden bg-zinc-950 pb-16 pt-28 text-white sm:pb-20 sm:pt-36 md:pt-44">
        <Scene
          kind="learning"
          className="absolute inset-0 -z-30 h-full w-full opacity-40"
        />
        <img
          src={IMAGES.hero}
          alt=""
          aria-hidden="true"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
          className="absolute inset-0 -z-20 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-zinc-950 via-zinc-950/85 to-zinc-950/50" />

        <div className="container-x relative">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="min-w-0 lg:col-span-7">
              <Eyebrow light className="mb-4">
                Novacrest Learning Ecosystem
              </Eyebrow>
              <h1 className="break-words text-3xl font-semibold !text-white min-[400px]:text-4xl sm:text-6xl lg:text-7xl">
                Learn on your phone, on your schedule.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-200 sm:mt-6 sm:text-lg">
                {edtech.description ||
                  "Novacrest's learning platform brings structured courses and practical training into one mobile app."}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  to="/student-login"
                  className="btn-gold justify-center text-center"
                >
                  Student Login (Code: {orgCode})
                  <ArrowRight size={15} />
                </Link>
                {L.openApp && (
                  <ExternalButton
                    href={L.openApp}
                    className="btn-ghost justify-center gap-2 text-white"
                  >
                    <Globe size={16} />
                    Open Web Portal
                  </ExternalButton>
                )}
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <StoreBadge
                  href={L.appStore}
                  Icon={AppStoreIcon}
                  small="Download on the"
                  big="App Store"
                />
                <StoreBadge
                  href={L.playStore}
                  Icon={GooglePlayIcon}
                  small="Get it on"
                  big="Google Play"
                />
              </div>
            </div>

            <div className="mx-auto w-full max-w-[260px] min-w-0 sm:max-w-xs lg:col-span-5 lg:max-w-none">
              <Phone3D />
            </div>
          </div>

          {/* Highlights strip */}
          <ul className="mt-14 grid grid-cols-2 gap-3 sm:mt-16 sm:gap-4 lg:grid-cols-4">
            {highlights.map(({ Icon, title, text }) => (
              <li
                key={title}
                className="min-w-0 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur sm:p-5"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-zinc-950">
                  <Icon size={18} />
                </span>
                <p className="mt-3 text-sm font-semibold text-white sm:text-base">
                  {title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                  {text}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* About                                                       */}
      {/* ---------------------------------------------------------- */}
      <section className="section bg-zinc-100">
        <div className="container-x grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="relative min-w-0 pb-6 lg:col-span-6">
            <SafeImg
              src={IMAGES.about}
              alt="Student learning on a laptop"
              className="aspect-[4/3] w-full rounded-3xl object-cover shadow-xl"
            />
            <div className="absolute bottom-0 left-4 right-4 flex items-center gap-3.5 rounded-2xl border border-zinc-200 bg-white p-4 shadow-lg sm:left-6 sm:right-auto">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-zinc-950 text-white">
                <GraduationCap size={20} />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                  Organization Code
                </p>
                <p className="font-mono text-xl font-bold tracking-[0.15em] text-zinc-950">
                  {orgCode}
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <Eyebrow className="mb-3">
              Powered by Classplus / MyInstitute
            </Eyebrow>
            <h2 className="text-2xl font-semibold text-zinc-950 sm:text-4xl">
              About the learning ecosystem
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-600 sm:text-base">
              Courses, recorded lectures, mock tests and live sessions run
              inside our dedicated Classplus-powered MyInstitute LMS. Use
              Organization Code <b className="font-mono">{orgCode}</b> to sign
              in.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-zinc-700">
              {[
                "One organization code connects you to Novacrest",
                "Sign in securely with your mobile number and OTP",
                "Works on Android, iPhone and the web portal",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <CheckCircle2
                    size={18}
                    className="mt-0.5 shrink-0 text-emerald-600"
                  />
                  <span className="min-w-0">{t}</span>
                </li>
              ))}
            </ul>

            <Link
              to="/student-login"
              className="btn-navy mt-8 w-full justify-center sm:w-auto"
            >
              Go to Student Login
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* Courses                                                     */}
      {/* ---------------------------------------------------------- */}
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

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c, i) => {
              const Icon = COURSE_ICONS[i % COURSE_ICONS.length];
              const img = c.image || IMAGES.courses[i % IMAGES.courses.length];
              return (
                <Reveal key={c.title} delay={i * 60}>
                  <article className="arch-card flex h-full min-w-0 flex-col overflow-hidden">
                    <div className="relative">
                      <SafeImg
                        src={img}
                        alt={c.title}
                        className="h-44 w-full object-cover sm:h-48"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 to-transparent" />
                      <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 font-mono text-xs font-semibold text-zinc-900">
                        0{i + 1}
                      </span>
                      {isDemo && (
                        <span className="absolute right-4 top-4">
                          <DemoBadge />
                        </span>
                      )}
                      <span className="absolute -bottom-5 left-5 grid h-11 w-11 place-items-center rounded-xl bg-zinc-950 text-white shadow-lg ring-4 ring-white">
                        <Icon size={19} />
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5 pt-9 sm:p-6 sm:pt-9">
                      <h3 className="break-words text-xl font-semibold text-zinc-950 sm:text-2xl">
                        {c.title}
                      </h3>
                      <p className="mt-2.5 break-words text-sm leading-relaxed text-zinc-600">
                        {c.description}
                      </p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* How it works                                                */}
      {/* ---------------------------------------------------------- */}
      <section className="section bg-zinc-950 text-white">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow light className="mb-3 justify-center">
              Getting Started
            </Eyebrow>
            <h2 className="text-2xl font-semibold !text-white sm:text-4xl">
              Start learning in three steps
            </h2>
            <p className="mt-3 text-sm text-zinc-400 sm:text-base">
              From download to your first class in a few minutes.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 md:grid-cols-3 md:gap-6">
            {steps.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 60}>
                <div className="h-full min-w-0 rounded-3xl border border-zinc-800 bg-zinc-900 p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-zinc-950">
                      <Icon size={21} />
                    </span>
                    <span className="font-mono text-xs text-zinc-500">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 break-words text-xl font-semibold !text-white">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* Platform benefits                                           */}
      {/* ---------------------------------------------------------- */}
      <section className="section bg-zinc-100">
        <div className="container-x grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-6">
            <Eyebrow className="mb-3">Platform Benefits</Eyebrow>
            <h2 className="text-2xl font-semibold text-zinc-950 sm:text-4xl">
              What the app offers
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
              Built for focused, practical learning on the move.
            </p>

            <ul className="mt-8 space-y-4">
              {benefits.map(({ Icon, title, text }) => (
                <li
                  key={title}
                  className="flex min-w-0 items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-zinc-950 text-white">
                    <Icon size={19} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-zinc-950 sm:text-lg">
                      {title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                      {text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <SafeImg
              src={IMAGES.mobile}
              alt="Notebook and laptop on a study desk"
              className="aspect-[4/3] w-full rounded-3xl object-cover shadow-xl"
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* Final CTA                                                   */}
      {/* ---------------------------------------------------------- */}
      <section className="bg-white py-12 sm:py-16 md:py-20">
        <div className="container-x">
          <div className="relative isolate overflow-hidden rounded-3xl bg-zinc-950 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
            <img
              src={IMAGES.cta}
              alt=""
              aria-hidden="true"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="absolute inset-0 -z-20 h-full w-full object-cover opacity-30"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-br from-zinc-950/90 via-zinc-950/80 to-zinc-950/60" />

            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white text-zinc-950">
              <GraduationCap size={26} />
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl text-2xl font-semibold !text-white sm:text-4xl">
              Ready to start learning with Novacrest?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              Download the app, enter code{" "}
              <b className="font-mono text-white">{orgCode}</b> and open your
              courses.
            </p>

            <div className="mx-auto mt-8 flex max-w-md flex-col items-stretch gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
              <Link to="/student-login" className="btn-gold justify-center">
                Student Login
                <ArrowRight size={15} />
              </Link>
              <StoreBadge
                href={L.appStore}
                Icon={AppStoreIcon}
                small="Download on the"
                big="App Store"
              />
              <StoreBadge
                href={L.playStore}
                Icon={GooglePlayIcon}
                small="Get it on"
                big="Google Play"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
