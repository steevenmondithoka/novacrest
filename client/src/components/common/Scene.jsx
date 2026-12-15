import { useState } from "react";
import { IMAGES } from "../../config/images";

const Grad = ({ id, a, b, c }) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor={a} />
    {c && <stop offset=".6" stopColor={c} />}
    <stop offset="1" stopColor={b} />
  </linearGradient>
);

// Clean fallback SVG if external photography is unreachable offline
const kinds = {
  skyline: () => (
    <>
      <defs>
        <Grad id="g1" a="#0f172a" c="#1e293b" b="#475569" />
      </defs>
      <rect width="400" height="300" fill="url(#g1)" />
      {[
        [24, 130, 52],
        [84, 80, 48],
        [140, 150, 42],
        [190, 45, 58],
        [256, 100, 48],
        [312, 135, 56],
      ].map(([x, y, w], i) => (
        <rect key={i} x={x} y={y} width={w} height={300 - y} fill="#090d16" />
      ))}
    </>
  ),
  house: () => (
    <>
      <defs>
        <Grad id="g2" a="#1e293b" b="#94a3b8" />
      </defs>
      <rect width="400" height="300" fill="url(#g2)" />
      <rect x="115" y="150" width="170" height="90" fill="#f8fafc" />
      <polygon points="95,152 200,88 305,152" fill="#334155" />
    </>
  ),
  interior: () => <rect width="400" height="300" fill="#e4e4e7" />,
  facade: () => <rect width="400" height="300" fill="#27272a" />,
  blueprint: () => <rect width="400" height="300" fill="#1e293b" />,
  learning: () => <rect width="400" height="300" fill="#27272a" />,
  career: () => <rect width="400" height="300" fill="#3f3f46" />,
  site: () => <rect width="400" height="300" fill="#52525b" />,
};

export default function Scene({
  kind = "skyline",
  className = "",
  label,
  src: overrideSrc,
}) {
  const [failed, setFailed] = useState(false);
  const src = overrideSrc || IMAGES[kind];

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={label || kind}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`object-cover ${className}`}
      />
    );
  }

  const K = kinds[kind] || kinds.skyline;
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label || `${kind} visual`}
      className={className}
    >
      <K />
    </svg>
  );
}

export const sceneKinds = Object.keys(kinds);
