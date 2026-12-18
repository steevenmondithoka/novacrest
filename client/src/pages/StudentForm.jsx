import { Link, useParams } from "react-router-dom";
import { CalendarClock, EyeOff } from "lucide-react";
import PageHero from "../components/common/PageHero";
import DynamicForm from "../components/forms/DynamicForm";
import useApi from "../hooks/useApi";
import useSeo from "../hooks/useSeo";
import { getForm, toFields, submitCustomForm } from "../services/formService";

// Public page for any form created in Admin → Forms.  URL: /forms/<slug>
export default function StudentForm() {
  const { slug } = useParams();
  const { data: form, loading, error } = useApi(() => getForm(slug), [slug]);

  useSeo(
    form?.title || "Student Form",
    (
      form?.description || "Share your details with Novacrest Developers."
    ).slice(0, 160),
  );

  if (loading)
    return (
      <section className="section pt-40">
        <p className="container-x text-sm text-zinc-500">Loading form…</p>
      </section>
    );

  if (error || !form)
    return (
      <section className="section pt-40">
        <div className="container-x">
          <h1 className="text-4xl font-semibold text-zinc-950">
            Form not available
          </h1>
          <p className="mt-3 text-zinc-600">
            {error ||
              "This form does not exist or is no longer accepting responses."}
          </p>
          <Link to="/" className="btn-navy mt-6">
            Back to home
          </Link>
        </div>
      </section>
    );

  return (
    <>
      <PageHero
        eyebrow="Student Form"
        title={form.title}
        text={form.description}
      />
      <section className="section">
        <div className="container-x">
          <div className="mx-auto max-w-3xl">
            {!form.isActive && (
              <p className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
                <EyeOff size={15} /> Draft preview. Students cannot see this
                form until you switch it on.
              </p>
            )}
            <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-9">
              {form.isOpen ? (
                <>
                  {form.closesAt && (
                    <p className="mb-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                      <CalendarClock size={14} />
                      Open until{" "}
                      {new Date(form.closesAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  )}
                  <DynamicForm
                    key={form.slug}
                    type={`custom-${form.slug}`}
                    fields={toFields(form)}
                    submitFn={submitCustomForm(form.slug)}
                    submitLabel="Submit"
                    successText={
                      form.successMessage ||
                      "Thank you. Your response has been received."
                    }
                  />
                </>
              ) : (
                <p className="text-base font-medium text-zinc-700">
                  This form is no longer accepting responses.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
