import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

export function Reveal({ children, delay = 0, className = "", from = "up" }) {
  const ref = useRef(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setV(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`reveal ${from !== "up" ? "r-" + from : ""} ${v ? "in" : ""} ${className}`}
      style={
        delay ? { transitionDelay: `${Math.min(delay, 220)}ms` } : undefined
      }
    >
      {children}
    </div>
  );
}

export function Tilt({ children, className = "" }) {
  return (
    <div
      className={`transition-transform duration-300 hover:-translate-y-1 ${className}`}
    >
      {children}
    </div>
  );
}

export function useScrollY() {
  return 0;
}

export function Phone3D() {
  return (
    <div className="mx-auto w-full max-w-[290px]" aria-hidden="true">
      <div className="rounded-[2.5rem] border border-zinc-700 bg-zinc-900 p-3 shadow-2xl">
        <div className="overflow-hidden rounded-[2rem] bg-white p-5 text-zinc-900">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-100 pb-3">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              Novacrest App
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>
          <div className="mb-4 rounded-2xl bg-zinc-100 p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              Featured Track
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-zinc-950">
              Architecture & BIM
            </p>
          </div>
          <div className="space-y-2.5">
            {[
              "Live Studio Sessions",
              "CAD & Revit Modules",
              "Mock Assessments",
            ].map((item, i) => (
              <div
                key={item}
                className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zinc-950 font-mono text-[11px] font-semibold text-white">
                  0{i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-zinc-900">
                    {item}
                  </p>
                  <div className="mt-1.5 h-1 w-2/3 rounded-full bg-zinc-300" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Count({ to, suffix = "" }) {
  const ref = useRef(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t) => {
          const p = Math.min((t - t0) / 700, 1);
          setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
}

export function ScrollProgress() {
  const barRef = useRef(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = barRef.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-zinc-950"
      style={{ transform: "scaleX(0)" }}
    />
  );
}

export function Parallax({ children, className = "" }) {
  return <div className={className}>{children}</div>;
}

export function ScrollText({ children, className = "" }) {
  return (
    <div className={`w-max whitespace-nowrap ${className}`}>{children}</div>
  );
}

export function HScroll({ children }) {
  return <div className="flex flex-wrap gap-6">{children}</div>;
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 600;
      setShow((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <button
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`fixed bottom-6 right-6 z-40 grid h-11 w-11 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-900 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-950 hover:text-white ${
        show
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <ArrowUp size={18} />
    </button>
  );
}
