import { useState } from "react";
import {
  Loader2,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  Send,
} from "lucide-react";
import { validate } from "../../utils/validate";
import { mockSubmit } from "../../services/mockService";
import { errorMessage } from "../../services/api";

// What the file picker offers. The server re-checks every upload.
const ACCEPT_ATTR = {
  image: ".jpg,.jpeg,.png",
  pdf: ".pdf",
  document: ".pdf,.doc,.docx,.jpg,.jpeg,.png",
};
const ACCEPT_HINT = {
  image: "JPG or PNG, max 5 MB",
  pdf: "PDF, max 5 MB",
  document: "PDF, Word, JPG or PNG, max 5 MB",
};
const GROUP = ["radio", "checkbox"];

export default function DynamicForm({
  type,
  fields,
  initial = {},
  submitLabel = "Send",
  successText,
  submitFn = mockSubmit,
}) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState(null);
  const [apiError, setApiError] = useState("");

  const set = (n, v) => {
    setValues((s) => ({ ...s, [n]: v }));
    setErrors((e) => ({ ...e, [n]: undefined }));
  };
  const toggle = (n, o) => {
    const cur = values[n] || [];
    set(n, cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o]);
  };

  async function onSubmit(ev) {
    ev.preventDefault();
    const e = validate(fields, values);
    setErrors(e);
    if (Object.keys(e).length) return;
    setStatus("loading");
    try {
      setResult(await submitFn(type, values));
      setStatus("success");
      setValues(initial);
    } catch (err) {
      setApiError(errorMessage(err));
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="rounded-3xl border border-zinc-200 bg-zinc-50 p-8 text-zinc-950"
      >
        <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-zinc-950 text-white">
          <CheckCircle2 size={24} />
        </div>
        <h3 className="text-2xl font-semibold">Submission Confirmed</h3>
        <p className="mt-2 text-sm text-zinc-600">
          {successText || "Thank you. Your submission has been received."}
        </p>
        {result?.reference ? (
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 font-mono text-sm font-medium text-zinc-950">
            Reference ID: <span className="font-bold">{result.reference}</span>
          </div>
        ) : (
          <p className="mt-2 text-xs text-zinc-500">
            Demo mode: nothing was sent or saved.
          </p>
        )}
        <div className="mt-6">
          <button className="btn-navy" onClick={() => setStatus("idle")}>
            Submit another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={values.hp || ""}
        onChange={(e) => set("hp", e.target.value)}
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      {fields.map((f) => {
        const id = `${type}-${f.name}`;
        const err = errors[f.name];
        const isGroup = GROUP.includes(f.type);
        const span =
          f.full || f.type === "textarea" || f.type === "file" || isGroup
            ? "sm:col-span-2"
            : "";
        const labelCls =
          "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-700";
        const star = f.required && (
          <span className="ml-1 text-red-600" aria-hidden="true">
            *
          </span>
        );
        return (
          <div key={f.name} className={span}>
            {isGroup ? (
              <p className={labelCls}>
                {f.label}
                {star}
              </p>
            ) : (
              <label htmlFor={id} className={labelCls}>
                {f.label}
                {star}
              </label>
            )}

            {f.type === "textarea" ? (
              <textarea
                id={id}
                rows={4}
                placeholder={f.placeholder}
                className="input resize-y bg-zinc-50 focus:bg-white"
                value={values[f.name] || ""}
                onChange={(e) => set(f.name, e.target.value)}
              />
            ) : f.type === "select" ? (
              <select
                id={id}
                className="input bg-zinc-50 focus:bg-white"
                value={values[f.name] || ""}
                onChange={(e) => set(f.name, e.target.value)}
              >
                <option value="">Select…</option>
                {f.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : isGroup ? (
              <div
                role="group"
                aria-label={f.label}
                className="grid gap-2 sm:grid-cols-2"
              >
                {f.options.map((o) => (
                  <label
                    key={o}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-800 transition hover:border-zinc-950 hover:bg-white"
                  >
                    {f.type === "radio" ? (
                      <input
                        type="radio"
                        name={id}
                        className="h-4 w-4 accent-zinc-950"
                        checked={values[f.name] === o}
                        onChange={() => set(f.name, o)}
                      />
                    ) : (
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-zinc-950"
                        checked={(values[f.name] || []).includes(o)}
                        onChange={() => toggle(f.name, o)}
                      />
                    )}
                    <span className="break-words">{o}</span>
                  </label>
                ))}
              </div>
            ) : f.type === "file" ? (
              <label
                htmlFor={id}
                className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-4 text-sm transition hover:border-zinc-950 hover:bg-white"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200">
                  <UploadCloud size={18} />
                </span>
                <span className="flex-1 truncate text-zinc-700">
                  {values[f.name]?.name ||
                    `Choose a file${f.accept ? ` (${ACCEPT_HINT[f.accept]})` : " to attach…"}`}
                </span>
                <input
                  id={id}
                  type="file"
                  accept={ACCEPT_ATTR[f.accept] || ACCEPT_ATTR.document}
                  className="sr-only"
                  onChange={(e) => set(f.name, e.target.files[0] || null)}
                />
              </label>
            ) : (
              <input
                id={id}
                type={f.type}
                placeholder={f.placeholder}
                className="input bg-zinc-50 focus:bg-white"
                value={values[f.name] || ""}
                onChange={(e) => set(f.name, e.target.value)}
              />
            )}

            {f.helpText && !err && (
              <p className="mt-1.5 text-xs text-zinc-500">{f.helpText}</p>
            )}
            {err && (
              <p
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
                role="alert"
              >
                <AlertCircle size={13} />
                {err}
              </p>
            )}
          </div>
        );
      })}
      <div className="pt-2 sm:col-span-2">
        {status === "error" && (
          <p
            role="alert"
            className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
          >
            {apiError}
          </p>
        )}
        <button
          className="btn-navy w-full sm:w-auto"
          disabled={status === "loading"}
        >
          {status === "loading" ? (
            <Loader2 className="animate-spin" size={16} />
          ) : (
            <Send size={15} />
          )}
          {status === "loading" ? "Sending…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
