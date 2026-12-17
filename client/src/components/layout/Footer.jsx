import { Link } from "react-router-dom";
import { Mail, Phone, Globe, ArrowUpRight, MapPin } from "lucide-react";
import { Logo } from "./Navbar";
import { NAV } from "../../config/site";
import { useSettings } from "../../context/SettingsContext";
import { ExternalButton } from "../common/ui";

export default function Footer() {
  const SITE = useSettings();
  const social = Object.entries(SITE.social).filter(
    ([k]) => k !== "youtube" || SITE.social.youtube,
  );

  return (
    <footer className="border-t border-zinc-200 bg-zinc-950 text-zinc-400">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 border-b border-zinc-800 py-12 md:flex-row md:items-center">
          <div>
            <Logo light />
            <p className="mt-3 max-w-md font-display text-2xl italic text-zinc-300">
              {SITE.tagline}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/architecture#enquiry" className="btn-gold">
              Project Enquiry
              <ArrowUpRight size={16} />
            </Link>
            <Link to="/careers" className="btn-ghost text-white">
              Career Hub
            </Link>
          </div>
        </div>

        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div>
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

          <div>
            <p className="eyebrow-light mb-4">Contact Studio</p>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Mail size={15} className="mt-0.5 shrink-0 text-white" />
                <a
                  href={`mailto:${SITE.email}`}
                  className="break-all text-zinc-300 hover:text-white"
                >
                  {SITE.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone size={15} className="mt-0.5 shrink-0 text-white" />
                <a
                  href={SITE.phoneHref}
                  className="text-zinc-300 hover:text-white"
                >
                  {SITE.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Globe size={15} className="mt-0.5 shrink-0 text-white" />
                <a
                  href={SITE.websiteUrl}
                  className="text-zinc-300 hover:text-white"
                >
                  {SITE.website}
                </a>
              </li>
              {SITE.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin size={15} className="mt-0.5 shrink-0 text-white" />
                  <span className="text-zinc-300">{SITE.address}</span>
                </li>
              )}
            </ul>
          </div>

          <div>
            <p className="eyebrow-light mb-4">Social Channels</p>
            <div className="flex flex-wrap gap-2">
              {social.map(([k, v]) =>
                v ? (
                  <a
                    key={k}
                    href={v}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-zinc-700 px-3.5 py-1.5 text-xs capitalize text-zinc-200 transition hover:border-white hover:text-white"
                  >
                    {k}
                  </a>
                ) : (
                  <span
                    key={k}
                    title="Link not configured"
                    className="rounded-full border border-zinc-800 px-3.5 py-1.5 text-xs capitalize text-zinc-600"
                  >
                    {k}
                  </span>
                ),
              )}
            </div>
          </div>

          <div>
            <p className="eyebrow-light mb-4">Learning Portal</p>
            <p className="mb-4 text-xs leading-relaxed text-zinc-500">
              Use Organization Code{" "}
              <b className="font-mono text-zinc-300">
                {SITE.lms?.organizationCode || "IEDOJF"}
              </b>{" "}
              on MyInstitute.
            </p>
            <div className="flex flex-col items-start gap-2.5">
              <Link
                to="/student-login"
                className="btn-gold w-full justify-start text-xs"
              >
                Student Login
              </Link>
              <ExternalButton
                href={SITE.appLinks.appStore}
                className="btn-ghost w-full justify-start text-xs text-white"
              >
                App Store (MyInstitute)
              </ExternalButton>
              <ExternalButton
                href={SITE.appLinks.playStore}
                className="btn-ghost w-full justify-start text-xs text-white"
              >
                Google Play
              </ExternalButton>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 py-6 text-xs text-zinc-500">
          <p>
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          <div className="flex gap-5">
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

          <div className="flex flex-col gap-4 border-t border-zinc-800 py-6 text-xs text-zinc-500">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p>
                © {new Date().getFullYear()} {SITE.name}. All rights reserved.
              </p>

              <div className="flex flex-wrap gap-5">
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

            <div className="text-center">
              Designed & Developed by{" "}
              <a
                href="www.sravoratechnologies.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-zinc-300 transition-colors hover:text-white"
              >
                Sravora Technologies
                <ArrowUpRight size={12} className="ml-1 inline" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
