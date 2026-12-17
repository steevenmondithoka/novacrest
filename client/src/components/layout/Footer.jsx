import { Link } from "react-router-dom";
import { Mail, Phone, Globe, ArrowUpRight, MapPin } from "lucide-react";
import { Logo } from "./Navbar";
import { NAV } from "../../config/site";
import { useSettings } from "../../context/SettingsContext";

/* ------------------------------------------------------------------ */
/* Brand icons (inline SVG so they work with any lucide-react version) */
/* ------------------------------------------------------------------ */

const InstagramIcon = ({ size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
  </svg>
);

const LinkedInIcon = ({ size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z" />
  </svg>
);

const FacebookIcon = ({ size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M14 8h2.2V5H13.6C11.3 5 10 6.5 10 8.8V11H8v3h2v6.5h3V14h2.3l.4-3H13V9.2c0-.7.3-1.2 1-1.2z" />
  </svg>
);

const YouTubeIcon = ({ size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z" />
  </svg>
);

const XIcon = ({ size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M18.9 3H22l-7.2 8.2L23 21h-6.6l-5.2-6.7L5.2 21H2l7.7-8.8L1.5 3h6.7l4.7 6.1L18.9 3zm-1.2 16h1.8L7.4 4.9H5.5L17.7 19z" />
  </svg>
);

/* Multicolour Google Play triangle */
const GooglePlayIcon = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4.2 2.3 13.2 12l-9 9.7z" fill="#00A0FF" />
    <path d="M4.2 2.3 15.6 9.1 13.2 12z" fill="#00F076" />
    <path d="M15.6 9.1 20.5 12l-4.9 2.9-2.4-2.9z" fill="#FFD400" />
    <path d="M13.2 12l2.4 2.9L4.2 21.7z" fill="#FF3A44" />
  </svg>
);

/* App Store: blue tile with a white "A" */
const AppStoreIcon = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="appstore-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2AC9FA" />
        <stop offset="1" stopColor="#1275F0" />
      </linearGradient>
    </defs>
    <rect width="24" height="24" rx="5.5" fill="url(#appstore-grad)" />
    <path
      d="M12 5.8 8.2 12.6M12 5.8l3.8 6.8M6.4 16.6h11.2M9.2 12.6h2.6"
      stroke="#fff"
      strokeWidth="1.8"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);

/* Social platform config: icon + brand colour classes */
const SOCIALS = {
  instagram: {
    label: "Instagram",
    Icon: InstagramIcon,
    cls: "bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285AEB_90%)] text-white",
  },
  linkedin: {
    label: "LinkedIn",
    Icon: LinkedInIcon,
    cls: "bg-[#0A66C2] text-white",
  },
  facebook: {
    label: "Facebook",
    Icon: FacebookIcon,
    cls: "bg-[#1877F2] text-white",
  },
  youtube: {
    label: "YouTube",
    Icon: YouTubeIcon,
    cls: "bg-[#FF0000] text-white",
  },
  twitter: {
    label: "X (Twitter)",
    Icon: XIcon,
    cls: "bg-black text-white ring-1 ring-zinc-700",
  },
  x: {
    label: "X (Twitter)",
    Icon: XIcon,
    cls: "bg-black text-white ring-1 ring-zinc-700",
  },
};

const iconBase =
  "flex h-10 w-10 items-center justify-center rounded-full transition duration-200";

function SocialLink({ name, href }) {
  const cfg = SOCIALS[name.toLowerCase()] || {
    label: name,
    Icon: Globe,
    cls: "bg-zinc-700 text-white",
  };
  const { Icon, label, cls } = cfg;

  if (!href) {
    return (
      <span
        title={`${label} link not configured`}
        aria-label={`${label} (not available)`}
        className={`${iconBase} bg-zinc-800 text-zinc-600`}
      >
        <Icon size={18} />
      </span>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className={`${iconBase} ${cls} hover:-translate-y-0.5 hover:brightness-110`}
    >
      <Icon size={18} />
    </a>
  );
}

function StoreBadge({ href, Icon, small, big }) {
  const cls =
    "flex w-full items-center gap-3 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-left transition duration-200";

  const content = (
    <>
      <Icon size={26} />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="text-[10px] uppercase tracking-wide text-zinc-400">
          {small}
        </span>
        <span className="truncate text-sm font-semibold text-white">{big}</span>
      </span>
    </>
  );

  if (!href) {
    return (
      <span
        title="Link not configured"
        className={`${cls} cursor-not-allowed opacity-50`}
      >
        {content}
      </span>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${cls} hover:-translate-y-0.5 hover:border-zinc-500 hover:bg-zinc-800`}
    >
      {content}
    </a>
  );
}

/* ------------------------------------------------------------------ */

export default function Footer() {
  const SITE = useSettings();
  const social = Object.entries(SITE.social || {}).filter(
    ([k]) => k !== "youtube" || SITE.social.youtube,
  );

  return (
    <footer className="border-t border-zinc-200 bg-zinc-950 text-zinc-400">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 border-b border-zinc-800 py-10 sm:py-12 md:flex-row md:items-center">
          <div className="min-w-0">
            <Logo light />
            <p className="mt-3 max-w-md font-display text-xl italic text-zinc-300 sm:text-2xl">
              {SITE.tagline}
            </p>
          </div>

          <div className="flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap">
            <Link
              to="/architecture#enquiry"
              className="btn-gold justify-center"
            >
              Project Enquiry
              <ArrowUpRight size={16} />
            </Link>

            <Link to="/careers" className="btn-ghost justify-center text-white">
              Career Hub
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 sm:py-14 lg:grid-cols-4">
          <div className="min-w-0">
            <p className="eyebrow-light mb-4">Navigation</p>
            <ul className="space-y-2.5 text-sm">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link
                    to={n.to}
                    className="text-zinc-400 transition-colors hover:text-white"
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <p className="eyebrow-light mb-4">Contact Studio</p>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Mail size={15} className="mt-0.5 shrink-0 text-white" />
                <a
                  href={`mailto:${SITE.email}`}
                  className="min-w-0 break-all text-zinc-300 hover:text-white"
                >
                  {SITE.email}
                </a>
              </li>

              <li className="flex items-start gap-2.5">
                <Phone size={15} className="mt-0.5 shrink-0 text-white" />
                <a
                  href={SITE.phoneHref}
                  className="min-w-0 text-zinc-300 hover:text-white"
                >
                  {SITE.phone}
                </a>
              </li>

              <li className="flex items-start gap-2.5">
                <Globe size={15} className="mt-0.5 shrink-0 text-white" />
                <a
                  href={SITE.websiteUrl}
                  className="min-w-0 break-all text-zinc-300 hover:text-white"
                >
                  {SITE.website}
                </a>
              </li>

              {SITE.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin size={15} className="mt-0.5 shrink-0 text-white" />
                  <span className="min-w-0 break-words text-zinc-300">
                    {SITE.address}
                  </span>
                </li>
              )}
            </ul>
          </div>

          <div className="min-w-0">
            <p className="eyebrow-light mb-4">Social Channels</p>
            <div className="flex flex-wrap gap-3">
              {social.map(([k, v]) => (
                <SocialLink key={k} name={k} href={v} />
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <p className="eyebrow-light mb-4">Learning Portal</p>
            <p className="mb-4 text-xs leading-relaxed text-zinc-500">
              Use Organization Code{" "}
              <b className="font-mono text-zinc-300">
                {SITE.lms?.organizationCode || "IEDOJF"}
              </b>{" "}
              on MyInstitute.
            </p>

            <div className="flex flex-col gap-2.5">
              <Link
                to="/student-login"
                className="btn-gold w-full justify-center text-xs"
              >
                Student Login
              </Link>

              <StoreBadge
                href={SITE.appLinks?.appStore}
                Icon={AppStoreIcon}
                small="Download on the"
                big="App Store"
              />

              <StoreBadge
                href={SITE.appLinks?.playStore}
                Icon={GooglePlayIcon}
                small="Get it on"
                big="Google Play"
              />
            </div>
          </div>
        </div>

        {/* Copyright and legal links */}
        <div className="flex flex-col gap-4 border-t border-zinc-800 py-6 text-xs text-zinc-500">
          <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
            <p>
              © {new Date().getFullYear()} {SITE.name}. All rights reserved.
            </p>

            <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
              <Link to="/legal/privacy" className="hover:text-white">
                Privacy Policy
              </Link>

              <Link to="/legal/terms" className="hover:text-white">
                Terms and Conditions
              </Link>

              <Link to="/admin" className="hover:text-white">
                Admin Portal
              </Link>
            </div>
          </div>

          {/* SRAVORA Technologies attribution */}
          <div className="text-center">
            Designed & Developed by{" "}
            <a
              href="https://sravoratechnologies.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-zinc-300 transition-colors hover:text-white"
            >
              SRAVORA Technologies
              <ArrowUpRight size={12} className="ml-1 inline" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
