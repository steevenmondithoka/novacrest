import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  ArrowUpRight,
  LogIn,
  LayoutDashboard,
  GraduationCap,
} from "lucide-react";
import { NAV } from "../../config/site";
import { getMe } from "../../services/authService";

export const Logo = ({ light }) => (
  <Link
    to="/"
    className="group flex items-center gap-3"
    aria-label="Novacrest Developers home"
  >
    <span className="relative block aspect-[4/3] h-10 shrink-0 overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-black/10">
      <img
        src="/images/logo.jpg"
        alt="Novacrest Developers logo"
        className="absolute max-w-none"
        style={{ width: "133.333%", left: "-16.667%", top: "-31.111%" }}
      />
    </span>
    <span className="flex flex-col leading-none">
      <span
        className={`font-display text-2xl font-semibold tracking-tight ${light ? "text-white" : "text-zinc-950"}`}
      >
        Novacrest
      </span>
      <span
        className={`font-mono text-[9px] uppercase tracking-[0.26em] ${light ? "text-zinc-300" : "text-zinc-500"}`}
      >
        Developers
      </span>
    </span>
  </Link>
);

const HERO = [
  "",
  "about",
  "architecture",
  "edtech",
  "careers",
  "contact",
  "student-login",
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 36;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    getMe()
      .then(() => active && setLoggedIn(true))
      .catch(() => active && setLoggedIn(false));
    return () => {
      active = false;
    };
  }, [pathname]);

  const light = !scrolled && HERO.includes(pathname.split("/")[1] ?? "");

  const linkCls = ({ isActive }) =>
    `relative whitespace-nowrap py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? light
          ? "text-white"
          : "text-zinc-950 font-semibold"
        : light
          ? "text-white/75 hover:text-white"
          : "text-zinc-500 hover:text-zinc-950"
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? "border-b border-zinc-200 bg-white/95 shadow-sm"
          : "bg-gradient-to-b from-zinc-950/75 via-zinc-950/35 to-transparent"
      }`}
    >
      <div className="container-x flex min-h-[70px] items-center justify-between gap-4">
        <Logo light={light} />

        <nav
          className="hidden items-center gap-5 xl:gap-6 lg:flex"
          aria-label="Main"
        >
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              className={linkCls}
            >
              {({ isActive }) => (
                <>
                  {n.label}
                  {isActive && (
                    <span
                      className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full ${light ? "bg-white" : "bg-zinc-950"}`}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            to="/student-login"
            className={`btn whitespace-nowrap !px-4 !py-2 text-xs ${
              light
                ? "bg-white text-zinc-950 hover:bg-zinc-100"
                : "bg-zinc-950 text-white hover:bg-zinc-800"
            }`}
          >
            <GraduationCap size={14} />
            Student Login
          </Link>
          <Link
            to="/admin"
            className={`btn whitespace-nowrap !px-3.5 !py-2 text-xs ${
              light
                ? "border border-white/25 text-white hover:bg-white/10"
                : "border border-zinc-300 bg-zinc-50 text-zinc-800 hover:border-zinc-950 hover:bg-white"
            }`}
          >
            {loggedIn ? <LayoutDashboard size={14} /> : <LogIn size={14} />}
            {loggedIn ? "Dashboard" : "Login"}
          </Link>
          <Link
            to="/contact"
            className={`btn hidden whitespace-nowrap !px-4 !py-2 text-xs xl:inline-flex ${
              light
                ? "border border-white/25 text-white hover:bg-white/10"
                : "border border-zinc-300 bg-white text-zinc-900 hover:border-zinc-950"
            }`}
          >
            Start a Project
            <ArrowUpRight size={14} />
          </Link>
        </div>

        <button
          className={`rounded-xl p-2 lg:hidden ${light ? "text-white hover:bg-white/10" : "text-zinc-950 hover:bg-zinc-100"}`}
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 text-zinc-900 lg:hidden">
          <div
            className="absolute inset-0 bg-zinc-950/70"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute right-0 top-0 flex h-full w-4/5 max-w-sm flex-col bg-white p-6 shadow-2xl">
            <div className="mb-8 flex items-center justify-between">
              <Logo />
              <button
                className="rounded-xl p-2 hover:bg-zinc-100"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex flex-1 flex-col gap-1">
              {NAV.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.to === "/"}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-zinc-950 text-white"
                        : "text-zinc-700 hover:bg-zinc-100"
                    }`
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </div>
            <div className="mt-6 space-y-2.5 border-t border-zinc-200 pt-5">
              <Link
                to="/student-login"
                onClick={() => setOpen(false)}
                className="btn-navy w-full"
              >
                <GraduationCap size={16} />
                Student Login (LMS)
              </Link>
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="btn-gold w-full"
              >
                {loggedIn ? <LayoutDashboard size={16} /> : <LogIn size={16} />}
                {loggedIn ? "Admin Dashboard" : "Admin Login"}
              </Link>
              <Link
                to="/contact"
                onClick={() => setOpen(false)}
                className="btn-gold w-full"
              >
                Get in Touch
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
