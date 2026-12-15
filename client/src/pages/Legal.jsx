import { useParams, Link } from "react-router-dom";
import useSeo from "../hooks/useSeo";
import { Eyebrow } from "../components/common/ui";

export default function Legal() {
  const { kind } = useParams();
  const t = kind === "terms" ? "Terms and Conditions" : "Privacy Policy";
  useSeo(t, `${t} for Novacrest Developers.`);

  return (
    <section className="section bg-zinc-100 pt-36">
      <div className="container-x max-w-3xl">
        <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm sm:p-12">
          <Eyebrow className="mb-3">Legal Information</Eyebrow>
          <h1 className="text-4xl font-semibold text-zinc-950 sm:text-5xl">
            {t}
          </h1>
          <p className="mt-6 text-base leading-relaxed text-zinc-600">
            Placeholder page. Final legal text must be supplied and reviewed by
            the company before launch.
          </p>
          <Link to="/" className="btn-navy mt-8">
            Return to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
