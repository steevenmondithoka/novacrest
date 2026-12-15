import Scene from "./Scene";
import { Eyebrow } from "./ui";

export default function PageHero({
  eyebrow = "Novacrest Studio",
  title,
  text,
  kind = "skyline",
  children,
}) {
  return (
    <section className="relative isolate overflow-hidden bg-zinc-950 pb-20 pt-36 text-white md:pb-24 md:pt-44">
      <Scene
        kind={kind}
        className="absolute inset-0 -z-20 h-full w-full opacity-50"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-zinc-950/95 via-zinc-950/75 to-zinc-950/35" />

      <div className="container-x relative">
        <Eyebrow light className="mb-4">
          {eyebrow}
        </Eyebrow>
        <h1 className="max-w-4xl text-4xl font-semibold !text-white sm:text-6xl md:text-7xl">
          {title}
        </h1>
        {text && (
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-200 sm:text-lg">
            {text}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
