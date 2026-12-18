import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Inbox,
  Users,
  Briefcase,
  Layers,
  Image,
  FileText,
  Megaphone,
  BarChart3,
  Settings,
  LogOut,
  Loader2,
  ExternalLink,
  Menu,
  X,
  Eye,
  EyeOff,
  ArrowRight,
  ClipboardList,
} from "lucide-react";
import { getMe, login, logout } from "../../services/authService";
import { getDashboard } from "../../services/dashboardService";
import { errorMessage } from "../../services/api";
import Scene from "../../components/common/Scene";

// Every screen lives in one lazily-loaded chunk (AdminScreens). It is requested
// as soon as Admin mounts, in parallel with the session check, so the first
// screen is ready by the time /auth/me returns.
const loadScreens = () => import("./AdminScreens");
const lz = (name) =>
  lazy(() => loadScreens().then((m) => ({ default: m[name] })));

const SCREENS = [
  ["Overview", "Dashboard Overview", LayoutDashboard, lz("Overview")],
  ["Enquiries", "Architectural Enquiries", Inbox, lz("Enquiries")],
  ["Applications", "Career Applications", Users, lz("Applications")],
  ["Opportunities", "Opportunities Management", Briefcase, lz("Opportunities")],
  ["Forms", "Student Forms", ClipboardList, lazy(() => import("./AdminForms"))],
  ["Services", "Services Management", Layers, lz("ServicesAdmin")],
  ["Portfolio", "Portfolio Management", Image, lz("Projects")],
  [
    "Site Content",
    "Website Content Management",
    FileText,
    lz("WebsiteContent"),
  ],
  ["Updates", "Latest Updates Management", Megaphone, lz("Updates")],
  ["Reports", "Reports & Analytics", BarChart3, lz("Reports")],
  ["Settings", "Admin Settings", Settings, lz("AdminSettings")],
];

const AdminLogo = ({ light }) => (
  <div className="flex items-center gap-3">
    <span className="relative block aspect-[4/3] h-10 shrink-0 overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-black/10">
      <img
        src="/images/logo.jpg"
        alt="Novacrest Developers logo"
        className="absolute max-w-none"
        style={{ width: "133.333%", left: "-16.667%", top: "-31.111%" }}
      />
    </span>
    <div className="leading-none">
      <p
        className={`font-display text-2xl font-semibold ${light ? "text-white" : "text-zinc-950"}`}
      >
        Novacrest
      </p>
      <p
        className={`mt-0.5 font-mono text-[9px] uppercase tracking-[0.25em] ${light ? "text-zinc-400" : "text-zinc-500"}`}
      >
        Executive Console
      </p>
    </div>
  </div>
);

function Login({ onDone }) {
  const [f, setF] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const go = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      onDone((await login(f.email, f.password)).admin);
    } catch (x) {
      setErr(errorMessage(x));
    }
    setBusy(false);
  };

  return (
    <div className="grid min-h-screen bg-zinc-950 lg:grid-cols-12">
      <div className="relative hidden overflow-hidden p-12 text-white lg:col-span-6 lg:flex lg:flex-col lg:justify-between">
        <Scene
          kind="skyline"
          className="absolute inset-0 h-full w-full opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-zinc-950/35" />

        <div className="relative z-10">
          <AdminLogo light />
        </div>

        <div className="relative z-10 max-w-lg">
          <span className="eyebrow-light mb-3">Studio Operations</span>
          <h2 className="text-5xl font-semibold !text-white">
            Manage architecture, talent & live site content.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-300">
            Track architectural enquiries, review Career Hub resumes, publish
            portfolio projects and update your website in real time.
          </p>
        </div>
      </div>

      <div className="grid place-items-center bg-zinc-100 p-6 sm:p-10 lg:col-span-6">
        <form
          onSubmit={go}
          className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-8 shadow-xl sm:p-10"
        >
          <div className="mb-8 flex items-center justify-between">
            <AdminLogo />
          </div>

          <h1 className="text-3xl font-semibold text-zinc-950">Welcome back</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Sign in with your authorised administrator account.
          </p>

          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-700">
                Email Address
              </label>
              <input
                className="input bg-zinc-50 focus:bg-white"
                type="email"
                placeholder="admin@novacrestdevelopers.com"
                autoComplete="username"
                required
                value={f.email}
                onChange={(e) => setF({ ...f, email: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-700">
                Password
              </label>
              <div className="relative">
                <input
                  className="input bg-zinc-50 pr-10 focus:bg-white"
                  type={showPw ? "text" : "password"}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  required
                  value={f.password}
                  onChange={(e) => setF({ ...f, password: e.target.value })}
                />
                <button
                  type="button"
                  aria-label={showPw ? "Hide password" : "Show password"}
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-800"
                >
                  {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
          </div>

          {err && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {err}
            </p>
          )}

          <button className="btn-navy mt-6 w-full" disabled={busy}>
            {busy ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <ArrowRight size={16} />
            )}
            Sign in to Console
          </button>

          <div className="mt-6 border-t border-zinc-200 pt-5 text-center">
            <Link
              to="/"
              className="text-xs font-semibold text-zinc-600 hover:text-zinc-950"
            >
              ← Return to public website
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Admin() {
  const [admin, setAdmin] = useState(undefined);
  const [i, setI] = useState(0);
  const [navOpen, setNavOpen] = useState(false);
  const [dash, setDash] = useState({ data: null, error: "", loading: true });
  const dashAt = useRef(0);

  // One shared dashboard request for badges, Overview and Reports.
  // maxAge (ms): skip the request when data is newer than that.
  const loadDash = useCallback((maxAge = 0) => {
    if (maxAge && Date.now() - dashAt.current < maxAge) return;
    dashAt.current = Date.now();
    setDash((d) => ({ ...d, loading: true, error: "" }));
    getDashboard()
      .then((data) => setDash({ data, error: "", loading: false }))
      .catch((e) => {
        dashAt.current = 0;
        setDash((d) => ({ ...d, error: errorMessage(e), loading: false }));
      });
  }, []);

  useEffect(() => {
    document.title = "Admin Console | Novacrest";
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex,nofollow";
    document.head.append(m);

    // Fire everything at once instead of one-after-another:
    loadScreens(); // preload screens chunk
    loadDash(); // dashboard data (ignored if the session turns out invalid)
    getMe()
      .then((d) => setAdmin(d.admin))
      .catch(() => setAdmin(null));
    return () => m.remove();
  }, [loadDash]);

  const badges = {
    Enquiries: dash.data?.stats?.newEnquiries || 0,
    Applications: dash.data?.stats?.newApplications || 0,
  };

  if (admin === undefined) {
    return (
      <div className="grid min-h-screen place-items-center bg-zinc-100">
        <div className="flex flex-col items-center gap-3 text-zinc-900">
          <Loader2 className="animate-spin text-zinc-950" size={28} />
          <span className="font-mono text-xs uppercase tracking-widest text-zinc-500">
            Loading Console…
          </span>
        </div>
      </div>
    );
  }

  if (!admin)
    return (
      <Login
        onDone={(a) => {
          setAdmin(a);
          loadDash();
        }}
      />
    );

  const [shortTitle, title, , Screen] = SCREENS[i];
  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="border-b border-zinc-800 px-5 py-5">
        <AdminLogo light />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {SCREENS.map(([st, full, I], k) => {
          const active = k === i;
          const badge = badges[st];
          return (
            <button
              key={full}
              onClick={() => {
                setI(k);
                setNavOpen(false);
              }}
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                active
                  ? "bg-white text-zinc-950 shadow-sm"
                  : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3 truncate">
                <I
                  size={17}
                  className={active ? "text-zinc-950" : "text-zinc-400"}
                />
                <span className="truncate">{st}</span>
              </span>
              {badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    active ? "bg-zinc-950 text-white" : "bg-white/15 text-white"
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-zinc-800 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-zinc-900 px-3.5 py-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-xs font-bold text-zinc-950">
            {admin.name?.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              {admin.name}
            </p>
            <p className="truncate font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              {admin.role}
            </p>
          </div>
        </div>
        <button
          onClick={async () => {
            await logout().catch(() => {});
            setAdmin(null);
          }}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut size={15} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-zinc-100">
      <aside className="hidden w-64 shrink-0 bg-zinc-950 text-white lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {navOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-zinc-950/70"
            onClick={() => setNavOpen(false)}
          />
          <aside className="relative h-full w-72 bg-zinc-950 text-white shadow-2xl">
            <button
              onClick={() => setNavOpen(false)}
              aria-label="Close navigation"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800"
            >
              <X size={18} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 bg-white px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setNavOpen(true)}
              aria-label="Open navigation"
              className="rounded-xl border border-zinc-200 p-2 text-zinc-900 lg:hidden"
            >
              <Menu size={18} />
            </button>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                {todayLabel} · {shortTitle}
              </p>
              <h1 className="text-2xl font-semibold text-zinc-950 sm:text-3xl">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setI(1)}
              className="hidden items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-medium text-zinc-700 transition hover:border-zinc-950 hover:bg-white sm:inline-flex"
            >
              <Inbox size={13} /> Enquiries
              {badges.Enquiries > 0 && (
                <span className="rounded-full bg-zinc-950 px-1.5 py-0.5 font-mono text-[10px] text-white">
                  {badges.Enquiries}
                </span>
              )}
            </button>
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800"
            >
              View Live Site
              <ExternalLink size={13} />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8">
          <div key={i} className="mx-auto max-w-7xl">
            <Suspense
              fallback={
                <div className="grid place-items-center py-20">
                  <Loader2 className="animate-spin text-zinc-900" size={26} />
                </div>
              }
            >
              <Screen
                admin={admin}
                onNavigate={setI}
                dash={dash}
                reloadDash={loadDash}
                onChanged={() => loadDash()}
              />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
