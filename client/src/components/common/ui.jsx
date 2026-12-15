import { useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Scene, { sceneKinds } from "./Scene";

export const Eyebrow = ({ children, light, className = "" }) => (
  <span className={`${light ? "eyebrow-light" : "eyebrow"} ${className}`}>
    <span className="h-px w-6 bg-current opacity-50" />
    {children}
  </span>
);

export const Heading = ({ eyebrow, title, intro, light, center }) => (
  <div className={`mb-10 max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
    {eyebrow && (
      <div className="mb-3">
        <Eyebrow light={light}>{eyebrow}</Eyebrow>
      </div>
    )}
    <h2
      className={`text-4xl font-semibold md:text-5xl ${light ? "!text-white" : "text-zinc-950"}`}
    >
      {title}
    </h2>
    {intro && (
      <p
        className={`mt-4 text-base leading-relaxed md:text-lg ${light ? "text-zinc-300" : "text-zinc-600"}`}
      >
        {intro}
      </p>
    )}
  </div>
);

export const DemoBadge = () => (
  <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white/95 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-700 shadow-sm">
    <span className="h-1.5 w-1.5 rounded-full bg-zinc-900" />
    Sample
  </span>
);

export function ExternalButton({ href, children, className = "btn-gold" }) {
  if (!href)
    return (
      <button
        type="button"
        disabled
        title="Link not configured yet"
        className={className}
      >
        {children} (coming soon)
      </button>
    );
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}

export const LinkButton = ({ to, children, className = "btn-gold" }) => (
  <Link to={to} className={className}>
    {children}
  </Link>
);

export const PlaceholderImage = ({ label, kind }) => (
  <div className="group aspect-[4/3] overflow-hidden rounded-2xl bg-zinc-100">
    <Scene
      kind={kind || sceneKinds[(label.length * 3) % sceneKinds.length]}
      label={label}
      className="h-full w-full transition duration-500 group-hover:scale-105"
    />
  </div>
);

// Hardware-accelerated snap carousel with prev/next buttons and touch swipe
export function Carousel({
  items,
  renderItem,
  itemClass = "w-[86%] sm:w-[48%] lg:w-[32%]",
}) {
  const trackRef = useRef(null);

  const slide = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.85, 280);
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">
          Swipe or use arrows to browse
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => slide(-1)}
            aria-label="Previous slide"
            className="grid h-10 w-10 place-items-center rounded-full border border-zinc-300 bg-white text-zinc-900 shadow-sm transition hover:border-zinc-950 hover:bg-zinc-950 hover:text-white"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => slide(1)}
            aria-label="Next slide"
            className="grid h-10 w-10 place-items-center rounded-full border border-zinc-300 bg-white text-zinc-900 shadow-sm transition hover:border-zinc-950 hover:bg-zinc-950 hover:text-white"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-3"
      >
        {items.map((item, idx) => (
          <div
            key={item.id || item.slug || idx}
            className={`shrink-0 snap-start ${itemClass}`}
          >
            {renderItem(item, idx)}
          </div>
        ))}
      </div>
    </div>
  );
}
