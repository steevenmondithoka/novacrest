import { useState } from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Copy,
  Check,
  Smartphone,
  Globe,
  ExternalLink,
  ShieldCheck,
  Search,
  KeyRound,
  CheckCircle2,
  Info,
  ArrowRight,
} from "lucide-react";
import useSeo from "../hooks/useSeo";
import PageHero from "../components/common/PageHero";
import { Heading, Eyebrow, ExternalButton } from "../components/common/ui";
import { useSettings } from "../context/SettingsContext";
import { Reveal } from "../components/common/fx";

export default function StudentLogin() {
  const SITE = useSettings();
  const lms = SITE.lms || {};
  const orgName = lms.organizationName || SITE.name;
  const orgCode = lms.organizationCode || "IEDOJF";
  const iosUrl = SITE.appLinks.appStore || lms.appStoreUrl;
  const androidUrl = SITE.appLinks.playStore || lms.playStoreUrl;
  const customPortalUrl = SITE.appLinks.openApp || lms.customDomainUrl;

  const [copied, setCopied] = useState(false);

  useSeo(
    "Student Login & LMS Access",
    `Access the ${orgName} learning portal powered by MyInstitute / Classplus using Organization Code ${orgCode}.`,
  );

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(orgCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API is unavailable
      const el = document.createElement("textarea");
      el.value = orgCode;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const steps = [
    {
      Icon: Smartphone,
      title: "Open MyInstitute App or Web Portal",
      desc: "Install the official MyInstitute app on iOS (or Android once linked), or open our official web learning portal.",
    },
    {
      Icon: KeyRound,
      title: `Enter Organization Code: ${orgCode}`,
      desc: `When prompted for your institute or organization code, enter ${orgCode} to connect directly to ${orgName}.`,
    },
    {
      Icon: CheckCircle2,
      title: "Verify via Mobile OTP",
      desc: "Sign in with your registered mobile number and OTP inside the official LMS to access courses, classes, and tests.",
    },
  ];

  return (
    <>
      <PageHero
        eyebrow={`${lms.provider || "Classplus / MyInstitute"} Portal`}
        kind="learning"
        title="Student Learning Portal"
        text={`Access live sessions, recorded lectures, study materials and assessments for ${orgName} through our official MyInstitute LMS integration.`}
      >
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {customPortalUrl ? (
            <ExternalButton href={customPortalUrl} className="btn-gold">
              Launch Web Learning Portal
              <ExternalLink size={15} />
            </ExternalButton>
          ) : (
            <a href="#lms-access" className="btn-gold">
              View Access Instructions
              <ArrowRight size={15} />
            </a>
          )}
          <ExternalButton href={iosUrl} className="btn-ghost text-white">
            Download iOS App (MyInstitute)
            <ExternalLink size={14} />
          </ExternalButton>
        </div>
      </PageHero>

      {/* Main Access Cards */}
      <section id="lms-access" className="section bg-zinc-100">
        <div className="container-x grid gap-8 lg:grid-cols-12">
          {/* Left: Organization Code & Web Portal Card */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 pb-6">
                <div className="flex items-center gap-3.5">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-zinc-950 text-white">
                    <GraduationCap size={22} />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                      Official Institute
                    </p>
                    <h2 className="text-2xl font-semibold text-zinc-950 sm:text-3xl">
                      {orgName}
                    </h2>
                  </div>
                </div>
                <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1 font-mono text-[11px] font-medium text-zinc-700">
                  {lms.provider || "Classplus / MyInstitute"}
                </span>
              </div>

              <p className="mt-6 text-sm leading-relaxed text-zinc-600 sm:text-base">
                {SITE.edtech?.description ||
                  `${orgName} delivers structured courses, recorded modules, mock assessments, and live mentoring through the Classplus-powered MyInstitute LMS.`}
              </p>

              {/* Prominent Organization Code Box */}
              <div className="mt-7 rounded-2xl border border-zinc-200 bg-zinc-50 p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                      Organization Code
                    </span>
                    <p className="mt-1 font-mono text-3xl font-bold tracking-[0.18em] text-zinc-950 sm:text-4xl">
                      {orgCode}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={copyCode}
                    aria-live="polite"
                    className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold transition ${
                      copied
                        ? "bg-emerald-600 text-white"
                        : "bg-zinc-950 text-white hover:bg-zinc-800"
                    }`}
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                    {copied ? "Code Copied" : "Copy Org Code"}
                  </button>
                </div>
                <p className="mt-3 text-xs text-zinc-500">
                  Required when signing in on the MyInstitute mobile app or
                  official web portal.
                </p>
              </div>

              {/* Official Web Portal / Custom Domain Access */}
              <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6">
                <div className="flex items-start gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-zinc-100 text-zinc-900">
                    <Globe size={18} />
                  </span>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-zinc-950">
                      Web Learning Portal
                    </h3>
                    {customPortalUrl ? (
                      <>
                        <p className="mt-1.5 text-sm text-zinc-600">
                          Access our officially mapped web portal directly in
                          your browser using Organization Code <b>{orgCode}</b>.
                        </p>
                        <div className="mt-4">
                          <ExternalButton
                            href={customPortalUrl}
                            className="btn-navy"
                          >
                            Open Web Learning Portal
                            <ExternalLink size={15} />
                          </ExternalButton>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="mt-1.5 text-sm text-zinc-600">
                          Our branded custom-domain web portal (e.g.{" "}
                          <span className="font-mono text-xs text-zinc-800">
                            learn.novacrestdevelopers.com
                          </span>{" "}
                          via official Classplus custom-domain mapping) is
                          configurable in Admin Settings once DNS verification
                          is active.
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          <button type="button" disabled className="btn-gold">
                            Web Portal (Custom Domain Setup Pending)
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Security Transparency Note */}
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-5 py-4 text-xs leading-relaxed text-zinc-600">
                <ShieldCheck
                  size={18}
                  className="mt-0.5 shrink-0 text-zinc-900"
                />
                <p>
                  <b className="text-zinc-900">
                    Secure Official Authentication:
                  </b>{" "}
                  Student logins and OTP verification are handled directly by
                  the official MyInstitute / Classplus platform. {orgName} never
                  collects or stores your LMS credentials on this website.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Mobile App Downloads & Quick Guide */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm sm:p-8">
              <Eyebrow className="mb-3">Mobile Apps</Eyebrow>
              <h2 className="text-3xl font-semibold text-zinc-950">
                Get the MyInstitute App
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                Study anywhere on your phone. Download <b>MyInstitute</b> and
                enter Organization Code <b>{orgCode}</b>.
              </p>

              <div className="mt-6 space-y-3">
                <a
                  href={iosUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-2xl bg-zinc-950 px-5 py-4 text-white transition hover:bg-zinc-800"
                >
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Available on iOS
                    </span>
                    <span className="text-sm font-semibold">
                      Download MyInstitute on App Store
                    </span>
                  </div>
                  <ExternalLink size={16} className="shrink-0" />
                </a>

                {androidUrl ? (
                  <a
                    href={androidUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-2xl border border-zinc-300 bg-white px-5 py-4 text-zinc-950 transition hover:border-zinc-950"
                  >
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                        Available on Android
                      </span>
                      <span className="text-sm font-semibold">
                        Get it on Google Play
                      </span>
                    </div>
                    <ExternalLink size={16} className="shrink-0" />
                  </a>
                ) : (
                  <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-5 py-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                          Android · Google Play
                        </span>
                        <span className="text-sm font-semibold text-zinc-700">
                          Android App (Link Pending Verification)
                        </span>
                      </div>
                      <Info size={16} className="shrink-0 text-zinc-400" />
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-500">
                      Search for <b>MyInstitute</b> on Google Play Store, open
                      the app, and enter Organization Code{" "}
                      <b className="font-mono text-zinc-800">{orgCode}</b>.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-zinc-950 p-7 text-white shadow-sm sm:p-8">
              <div className="flex items-center gap-2.5">
                <Search size={18} className="text-zinc-300" />
                <h3 className="text-2xl font-semibold !text-white">
                  Need enrollment help?
                </h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                If you are having trouble locating your batch or verifying your
                mobile number, contact our academic support team.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/contact" className="btn-gold">
                  Contact Support
                </Link>
                <Link to="/edtech" className="btn-ghost text-white">
                  Explore Courses
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Step-by-Step Instructions */}
      <section className="section bg-white">
        <div className="container-x">
          <Heading
            eyebrow="Getting Started"
            title="How to access your courses"
            intro={`Follow these three steps to log in to ${orgName} on MyInstitute.`}
          />
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map(({ Icon, title, desc }, i) => (
              <Reveal key={title} delay={i * 60}>
                <div className="arch-card flex h-full flex-col p-7">
                  <div className="mb-6 flex items-center justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-zinc-950 text-white">
                      <Icon size={20} />
                    </span>
                    <span className="font-mono text-xs text-zinc-400">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="text-2xl font-semibold text-zinc-950">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                    {desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
