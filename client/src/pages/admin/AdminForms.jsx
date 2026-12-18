import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Loader2,
  Plus,
  X,
  Trash2,
  Edit3,
  Eye,
  Download,
  Copy,
  Check,
  ArrowUp,
  ArrowDown,
  Link2,
  Search,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { API_URL, api, errorMessage } from "../../services/api";
import {
  adminList,
  adminDelete,
  adminPatch,
} from "../../services/dashboardService";
import { saveForm, getSubmission } from "../../services/formService";
import DynamicForm from "../../components/forms/DynamicForm";

/* ───────────── small shared bits (kept local so AdminScreens.jsx needs no changes) ───────────── */
const STATUSES = ["New", "Reviewed", "Contacted", "Closed"];
const TYPES = [
  ["text", "Short text"],
  ["textarea", "Long text"],
  ["number", "Number"],
  ["email", "Email"],
  ["tel", "Phone number"],
  ["date", "Date"],
  ["select", "Dropdown"],
  ["radio", "Single choice"],
  ["checkbox", "Multiple choice"],
  ["file", "File upload"],
];
const TYPE_LABEL = Object.fromEntries(TYPES);
const HAS_OPTIONS = ["select", "radio", "checkbox"];
const ACCEPT = [
  ["document", "PDF, Word or image"],
  ["pdf", "PDF only"],
  ["image", "Image only (JPG / PNG)"],
];

const fmt = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

const Panel = ({ children, className = "" }) => (
  <div
    className={`rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm ${className}`}
  >
    {children}
  </div>
);
const Busy = () => (
  <div className="grid place-items-center py-20">
    <Loader2 className="animate-spin text-zinc-900" size={26} />
  </div>
);
const Err = ({ msg, retry }) => (
  <Panel className="border-red-200 bg-red-50 text-red-800">
    <p className="text-sm font-medium">{msg}</p>
    {retry && (
      <button className="btn-navy mt-3 !py-2 text-xs" onClick={retry}>
        Try again
      </button>
    )}
  </Panel>
);
const Pill = ({ on, yes, no }) => (
  <span
    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
      on
        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
        : "border-zinc-200 bg-zinc-100 text-zinc-600"
    }`}
  >
    {on ? yes : no}
  </span>
);
const Table = ({ head, children }) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[680px] text-left text-sm">
      <thead>
        <tr className="border-b border-zinc-200 bg-zinc-50">
          {head.map((h) => (
            <th
              key={h}
              className="px-3.5 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500"
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-zinc-100">{children}</tbody>
    </table>
  </div>
);
const Pager = ({ meta, setPage }) =>
  meta && (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
      <span className="font-mono">
        {meta.total} total · Page {meta.page} of {meta.pages}
      </span>
      <span className="flex gap-2">
        <button
          className="rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 font-semibold text-zinc-800 transition hover:border-zinc-400 disabled:opacity-40"
          disabled={meta.page <= 1}
          onClick={() => setPage(meta.page - 1)}
        >
          Previous
        </button>
        <button
          className="rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 font-semibold text-zinc-800 transition hover:border-zinc-400 disabled:opacity-40"
          disabled={meta.page >= meta.pages}
          onClick={() => setPage(meta.page + 1)}
        >
          Next
        </button>
      </span>
    </div>
  );

function Modal({ title, subtitle, onClose, wide, children }) {
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ${wide ? "max-w-4xl" : "max-w-2xl"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-zinc-200 bg-zinc-50 px-6 py-4">
          <div>
            {subtitle && (
              <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                {subtitle}
              </p>
            )}
            <h2 className="text-2xl font-semibold text-zinc-950">{title}</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-xl p-1.5 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-950"
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

function useLoad(fn, deps) {
  const [s, setS] = useState({ data: null, error: "", loading: true });
  const run = useCallback(() => {
    setS((x) => ({ ...x, loading: true }));
    fn()
      .then((d) => setS({ data: d, error: "", loading: false }))
      .catch((e) =>
        setS({ data: null, error: errorMessage(e), loading: false }),
      );
  }, deps); // eslint-disable-line
  useEffect(run, [run]);
  return { ...s, reload: run };
}

const publicLink = (slug) => `${window.location.origin}/forms/${slug}`;

function CopyLink({ slug }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(publicLink(slug));
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-900 hover:border-zinc-950"
    >
      {done ? (
        <Check size={12} className="text-emerald-600" />
      ) : (
        <Link2 size={12} />
      )}
      {done ? "Copied" : "Copy link"}
    </button>
  );
}

/* ───────────── builder state helpers ───────────── */
let uidN = 0;
const uid = () => `f${Date.now().toString(36)}${uidN++}`;
const newField = (type = "text", extra = {}) => ({
  uid: uid(),
  key: undefined,
  label: "",
  type,
  required: false,
  placeholder: "",
  helpText: "",
  accept: "document",
  optionsText: HAS_OPTIONS.includes(type) ? "Option 1\nOption 2" : "",
  ...extra,
});
const blankDraft = () => ({
  title: "",
  description: "",
  successMessage: "",
  closesAt: "",
  isActive: true,
  fields: [
    newField("text", { label: "Full name", required: true }),
    newField("email", { label: "Email address", required: true }),
  ],
});
const fromForm = (f) => ({
  title: f.title,
  description: f.description || "",
  successMessage: f.successMessage || "",
  closesAt: f.closesAt ? String(f.closesAt).slice(0, 10) : "",
  isActive: f.isActive,
  fields: f.fields.map((x) =>
    newField(x.type, {
      key: x.key,
      label: x.label,
      required: x.required,
      placeholder: x.placeholder || "",
      helpText: x.helpText || "",
      accept: x.accept || "document",
      optionsText: (x.options || []).join("\n"),
    }),
  ),
});
const opts = (t) => [
  ...new Set(
    t
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
  ),
];

const TEMPLATE = () => ({
  title: "Student Interest Form",
  description:
    "Tell us about yourself and what you would like to learn. Our team will get in touch.",
  successMessage: "Thank you for your interest. We will contact you soon.",
  closesAt: "",
  isActive: true,
  fields: [
    newField("text", { label: "Full name", required: true }),
    newField("email", { label: "Email address", required: true }),
    newField("tel", { label: "Mobile number", required: true }),
    newField("text", { label: "College / University", required: true }),
    newField("select", {
      label: "Year of study",
      required: true,
      optionsText: "1st year\n2nd year\n3rd year\n4th year\nGraduated",
    }),
    newField("checkbox", {
      label: "Areas you are interested in",
      optionsText:
        "Architecture\nInterior Design\nCAD / BIM training\nInternship\nOther",
    }),
    newField("radio", {
      label: "Preferred mode of learning",
      optionsText: "Online\nOffline\nHybrid",
    }),
    newField("textarea", {
      label: "Why are you interested?",
      placeholder: "Tell us a little about your goals",
    }),
    newField("file", { label: "Resume (PDF)", accept: "pdf" }),
    newField("file", { label: "Your photo", accept: "image" }),
  ],
});

// Returns an error message, or the payload for the API.
function toPayload(d) {
  if (!d.title.trim()) return "Give the form a title.";
  if (!d.fields.length) return "Add at least one field.";
  for (const [i, f] of d.fields.entries()) {
    if (!f.label.trim()) return `Field ${i + 1} needs a label.`;
    if (HAS_OPTIONS.includes(f.type) && !opts(f.optionsText).length)
      return `"${f.label}" needs at least one option.`;
  }
  return {
    title: d.title.trim(),
    description: d.description.trim(),
    successMessage: d.successMessage.trim(),
    closesAt: d.closesAt || null,
    isActive: d.isActive,
    fields: d.fields.map((f) => ({
      ...(f.key && { key: f.key }),
      label: f.label.trim(),
      type: f.type,
      required: f.required,
      placeholder: f.placeholder.trim(),
      helpText: f.helpText.trim(),
      options: HAS_OPTIONS.includes(f.type) ? opts(f.optionsText) : [],
      ...(f.type === "file" && { accept: f.accept }),
    })),
  };
}

/* ───────────── builder modal ───────────── */
function FormBuilder({ initial, onClose, onSaved }) {
  const [draft, setDraft] = useState(() =>
    initial ? fromForm(initial) : blankDraft(),
  );
  const [tab, setTab] = useState("build");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const setF = (i, patch) =>
    setDraft((d) => ({
      ...d,
      fields: d.fields.map((f, k) => (k === i ? { ...f, ...patch } : f)),
    }));
  const move = (i, dir) =>
    setDraft((d) => {
      const a = [...d.fields],
        j = i + dir;
      if (j < 0 || j >= a.length) return d;
      [a[i], a[j]] = [a[j], a[i]];
      return { ...d, fields: a };
    });
  const remove = (i) =>
    setDraft((d) => ({ ...d, fields: d.fields.filter((_, k) => k !== i) }));
  const add = (type) =>
    setDraft((d) => ({ ...d, fields: [...d.fields, newField(type)] }));

  const previewFields = useMemo(
    () =>
      draft.fields
        .filter(
          (f) =>
            f.label.trim() &&
            (!HAS_OPTIONS.includes(f.type) || opts(f.optionsText).length),
        )
        .map((f) => ({
          name: f.uid,
          label: f.label,
          type: f.type,
          required: f.required,
          placeholder: f.placeholder,
          helpText: f.helpText,
          accept: f.accept,
          options: opts(f.optionsText),
        })),
    [draft.fields],
  );

  const save = async () => {
    const p = toPayload(draft);
    if (typeof p === "string") return setErr(p);
    setBusy(true);
    setErr("");
    try {
      await saveForm(initial?._id, p);
      onSaved();
    } catch (e) {
      setErr(errorMessage(e));
    }
    setBusy(false);
  };

  const lbl =
    "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-700";
  return (
    <Modal
      wide
      title={initial ? "Edit form" : "New form"}
      subtitle="Custom form builder"
      onClose={onClose}
    >
      <div className="mb-5 flex gap-1.5">
        {[
          ["build", "Build"],
          ["preview", "Preview"],
        ].map(([k, l]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${tab === k ? "bg-zinc-950 text-white" : "border border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-400"}`}
          >
            {l}
          </button>
        ))}
      </div>

      {tab === "preview" ? (
        <div className="mx-auto max-w-2xl">
          <h3 className="text-3xl font-semibold text-zinc-950">
            {draft.title || "Untitled form"}
          </h3>
          {draft.description && (
            <p className="mt-2 text-sm text-zinc-600">{draft.description}</p>
          )}
          <div className="mt-6 rounded-3xl border border-zinc-200 bg-white p-5">
            {previewFields.length ? (
              <DynamicForm
                key={JSON.stringify(previewFields)}
                type="preview"
                fields={previewFields}
                submitFn={() =>
                  new Promise((r) => setTimeout(() => r({}), 500))
                }
                submitLabel="Submit (preview only)"
                successText={
                  draft.successMessage ||
                  "Thank you. Your response has been received."
                }
              />
            ) : (
              <p className="text-sm text-zinc-500">
                Add fields with labels to see the preview.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {!initial && (
            <button
              type="button"
              className="btn-gold !py-2 text-xs"
              onClick={() =>
                window.confirm(
                  "Replace the current form with the sample student interest form?",
                ) && setDraft(TEMPLATE())
              }
            >
              <Sparkles size={14} /> Start from “Student interest form” template
            </button>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={lbl}>
                Form title *{" "}
                <span className="font-normal normal-case text-zinc-500">
                  (shown to students as the page heading)
                </span>
              </label>
              <input
                className="input bg-zinc-50 focus:bg-white"
                value={draft.title}
                maxLength={150}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="e.g. Student Interest Form 2027"
              />
            </div>
            <div className="sm:col-span-2">
              <label className={lbl}>Description</label>
              <textarea
                rows={3}
                className="input bg-zinc-50 focus:bg-white"
                value={draft.description}
                onChange={(e) =>
                  setDraft({ ...draft, description: e.target.value })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className={lbl}>Message after submit</label>
              <input
                className="input bg-zinc-50 focus:bg-white"
                value={draft.successMessage}
                onChange={(e) =>
                  setDraft({ ...draft, successMessage: e.target.value })
                }
                placeholder="Thank you. Your response has been received."
              />
            </div>
            <div>
              <label className={lbl}>Closes on (optional)</label>
              <input
                type="date"
                className="input bg-zinc-50 focus:bg-white"
                value={draft.closesAt}
                onChange={(e) =>
                  setDraft({ ...draft, closesAt: e.target.value })
                }
              />
            </div>
            <div>
              <label className={lbl}>Visibility</label>
              <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm font-medium">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-zinc-950"
                  checked={draft.isActive}
                  onChange={(e) =>
                    setDraft({ ...draft, isActive: e.target.checked })
                  }
                />
                Live (students can fill it)
              </label>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-lg font-semibold text-zinc-950">Fields</h3>
            <div className="space-y-3">
              {draft.fields.map((f, i) => (
                <div
                  key={f.uid}
                  className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-zinc-950 font-mono text-[11px] font-semibold text-white">
                      {i + 1}
                    </span>
                    <input
                      className="input min-w-[180px] flex-1 bg-white"
                      placeholder="Question / label"
                      value={f.label}
                      maxLength={200}
                      onChange={(e) => setF(i, { label: e.target.value })}
                      aria-label={`Field ${i + 1} label`}
                    />
                    <select
                      className="input w-auto bg-white"
                      value={f.type}
                      aria-label={`Field ${i + 1} type`}
                      onChange={(e) => {
                        const type = e.target.value;
                        setF(i, {
                          type,
                          optionsText: HAS_OPTIONS.includes(type)
                            ? f.optionsText || "Option 1\nOption 2"
                            : f.optionsText,
                        });
                      }}
                    >
                      {TYPES.map(([v, l]) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-zinc-700">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-zinc-950"
                        checked={f.required}
                        onChange={(e) =>
                          setF(i, { required: e.target.checked })
                        }
                      />
                      Required
                    </label>
                    <span className="ml-auto flex gap-1">
                      <button
                        type="button"
                        aria-label="Move up"
                        disabled={i === 0}
                        onClick={() => move(i, -1)}
                        className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-700 hover:border-zinc-950 disabled:opacity-30"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="Move down"
                        disabled={i === draft.fields.length - 1}
                        onClick={() => move(i, 1)}
                        className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-700 hover:border-zinc-950 disabled:opacity-30"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete field"
                        onClick={() => remove(i)}
                        className="rounded-lg border border-zinc-200 bg-white p-1.5 text-red-600 hover:border-red-400"
                      >
                        <Trash2 size={14} />
                      </button>
                    </span>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {HAS_OPTIONS.includes(f.type) && (
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                          Options (one per line)
                        </label>
                        <textarea
                          rows={4}
                          className="input bg-white"
                          value={f.optionsText}
                          onChange={(e) =>
                            setF(i, { optionsText: e.target.value })
                          }
                        />
                      </div>
                    )}
                    {f.type === "file" && (
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                          Allowed files (max 5 MB)
                        </label>
                        <select
                          className="input bg-white"
                          value={f.accept}
                          onChange={(e) => setF(i, { accept: e.target.value })}
                        >
                          {ACCEPT.map(([v, l]) => (
                            <option key={v} value={v}>
                              {l}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    {!["select", "radio", "checkbox", "file"].includes(
                      f.type,
                    ) && (
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                          Placeholder
                        </label>
                        <input
                          className="input bg-white"
                          value={f.placeholder}
                          maxLength={120}
                          onChange={(e) =>
                            setF(i, { placeholder: e.target.value })
                          }
                        />
                      </div>
                    )}
                    <div
                      className={
                        f.type === "file" ||
                        !["select", "radio", "checkbox"].includes(f.type)
                          ? ""
                          : "sm:col-span-2"
                      }
                    >
                      <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                        Help text (small note under the field)
                      </label>
                      <input
                        className="input bg-white"
                        value={f.helpText}
                        maxLength={300}
                        onChange={(e) => setF(i, { helpText: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-2xl border border-dashed border-zinc-300 p-4">
              <p className="mb-2.5 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                Add a field
              </p>
              <div className="flex flex-wrap gap-2">
                {TYPES.map(([v, l]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => add(v)}
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 transition hover:border-zinc-950"
                  >
                    {v === "file" ? (
                      <UploadCloud size={12} />
                    ) : (
                      <Plus size={12} />
                    )}{" "}
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {err && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700"
        >
          {err}
        </p>
      )}
      <div className="mt-6 flex justify-end gap-2.5 border-t border-zinc-100 pt-4">
        <button type="button" onClick={onClose} className="btn-gold">
          Cancel
        </button>
        <button
          type="button"
          onClick={save}
          className="btn-navy"
          disabled={busy}
        >
          {busy && <Loader2 size={16} className="animate-spin" />} Save form
        </button>
      </div>
    </Modal>
  );
}

/* ───────────── forms list ───────────── */
function FormsList({ onResponses }) {
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // null | "new" | form
  const [msg, setMsg] = useState("");
  const { data, loading, error, reload } = useLoad(
    () => adminList("forms", { page, limit: 10 }),
    [page],
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className="btn-navy" onClick={() => setEditing("new")}>
          <Plus size={16} /> Create form
        </button>
      </div>
      {msg && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          {msg}
        </p>
      )}

      <Panel className="overflow-hidden !p-0">
        {loading ? (
          <Busy />
        ) : error ? (
          <div className="p-5">
            <Err msg={error} retry={reload} />
          </div>
        ) : !data.items.length ? (
          <p className="py-14 text-center text-sm text-zinc-500">
            No forms yet. Create your first student form.
          </p>
        ) : (
          <div className="p-4">
            <Table
              head={[
                "Form",
                "Fields",
                "Responses",
                "Closes",
                "Status",
                "Actions",
              ]}
            >
              {data.items.map((f) => (
                <tr key={f._id} className="transition hover:bg-zinc-50">
                  <td className="px-3.5 py-3.5">
                    <p className="font-semibold text-zinc-950">{f.title}</p>
                    <p className="font-mono text-[11px] text-zinc-500">
                      /forms/{f.slug}
                    </p>
                  </td>
                  <td className="px-3.5 py-3.5 text-zinc-700">
                    {f.fields.length}
                  </td>
                  <td className="px-3.5 py-3.5 text-zinc-700">{f.responses}</td>
                  <td className="px-3.5 py-3.5 text-zinc-700">
                    {fmt(f.closesAt)}
                  </td>
                  <td className="px-3.5 py-3.5">
                    <Pill
                      on={f.isActive && f.isOpen}
                      yes="Live"
                      no={f.isActive ? "Closed" : "Draft"}
                    />
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <CopyLink slug={f.slug} />
                      <a
                        href={`/forms/${f.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-900 hover:border-zinc-950"
                      >
                        <Eye size={12} /> Open
                      </a>
                      <button
                        className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-900 hover:border-zinc-950"
                        onClick={() => onResponses(f._id)}
                      >
                        Responses
                      </button>
                      <button
                        className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-900 hover:border-zinc-950"
                        onClick={() => setEditing(f)}
                      >
                        <Edit3 size={12} /> Edit
                      </button>
                      <button
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                        onClick={async () => {
                          if (!window.confirm("Delete this form?")) return;
                          setMsg("");
                          try {
                            await adminDelete("forms", f._id);
                            reload();
                          } catch (x) {
                            setMsg(errorMessage(x));
                          }
                        }}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
            <Pager meta={data.meta} setPage={setPage} />
          </div>
        )}
      </Panel>

      {editing && (
        <FormBuilder
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
    </div>
  );
}

/* ───────────── responses ───────────── */
const answerText = (a) =>
  Array.isArray(a.value) ? a.value.join(", ") : a.value;

function Responses({ admin, initialForm }) {
  const forms = useLoad(() => adminList("forms", { limit: 100 }), []);
  const [formId, setFormId] = useState(initialForm || "");
  const [p, setP] = useState({ page: 1, search: "", status: "" });
  const [open, setOpen] = useState(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!formId && forms.data?.items?.length)
      setFormId(forms.data.items[0]._id);
  }, [forms.data, formId]);

  const list = useLoad(
    () =>
      formId
        ? adminList("form-submissions", { ...p, form: formId, limit: 10 })
        : Promise.resolve({ items: [], meta: null }),
    [formId, p.page, p.search, p.status],
  );

  const exportHref = (format) =>
    `${API_URL}/form-submissions/export?${new URLSearchParams({ form: formId, ...(p.status && { status: p.status }), format })}`;
  const act = async (fn) => {
    setMsg("");
    try {
      await fn();
      list.reload();
    } catch (e) {
      setMsg(errorMessage(e));
    }
  };
  const inspect = (id) => act(async () => setOpen(await getSubmission(id)));
  const setStatus = (id, status) =>
    act(async () => {
      const r = await adminPatch(`/form-submissions/${id}/status`, { status });
      setOpen((o) => (o && o._id === id ? r.submission : o));
    });

  if (forms.loading) return <Busy />;
  if (forms.error) return <Err msg={forms.error} retry={forms.reload} />;
  if (!forms.data.items.length)
    return (
      <Panel>
        <p className="py-10 text-center text-sm text-zinc-500">
          Create a form first, then responses will appear here.
        </p>
      </Panel>
    );

  return (
    <div className="space-y-4">
      <Panel className="flex flex-wrap items-center gap-3">
        <select
          className="input max-w-xs bg-zinc-50 focus:bg-white"
          aria-label="Form"
          value={formId}
          onChange={(e) => {
            setFormId(e.target.value);
            setP({ page: 1, search: "", status: "" });
          }}
        >
          {forms.data.items.map((f) => (
            <option key={f._id} value={f._id}>
              {f.title} ({f.responses})
            </option>
          ))}
        </select>
        <label className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3.5 top-3 text-zinc-400" size={16} />
          <input
            className="input bg-zinc-50 pl-10 focus:bg-white"
            placeholder="Search name, email, reference…"
            aria-label="Search"
            onChange={(e) => setP({ ...p, search: e.target.value, page: 1 })}
          />
        </label>
        <select
          className="input max-w-[170px] bg-zinc-50 focus:bg-white"
          aria-label="Status"
          value={p.status}
          onChange={(e) => setP({ ...p, status: e.target.value, page: 1 })}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <div className="ml-auto flex gap-2">
          <a
            className="btn-gold !px-4 !py-2 text-xs"
            target="_blank"
            rel="noreferrer"
            href={exportHref("csv")}
          >
            <Download size={14} /> CSV
          </a>
          <a
            className="btn-navy !px-4 !py-2 text-xs"
            target="_blank"
            rel="noreferrer"
            href={exportHref("xlsx")}
          >
            <Download size={14} /> Excel
          </a>
        </div>
      </Panel>

      {msg && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          {msg}
        </p>
      )}

      <Panel className="overflow-hidden !p-0">
        {list.loading ? (
          <Busy />
        ) : list.error ? (
          <div className="p-5">
            <Err msg={list.error} retry={list.reload} />
          </div>
        ) : !list.data.items.length ? (
          <p className="py-14 text-center text-sm text-zinc-500">
            No responses yet.
          </p>
        ) : (
          <div className="p-4">
            <Table
              head={["Reference", "Name", "Email", "Date", "Status", "Action"]}
            >
              {list.data.items.map((r) => (
                <tr key={r._id} className="transition hover:bg-zinc-50">
                  <td className="px-3.5 py-3.5 font-mono text-xs font-medium text-zinc-900">
                    {r.reference}
                  </td>
                  <td className="px-3.5 py-3.5 text-zinc-700">
                    {r.respondentName || "—"}
                  </td>
                  <td className="px-3.5 py-3.5 text-zinc-700">
                    {r.respondentEmail || "—"}
                  </td>
                  <td className="px-3.5 py-3.5 text-zinc-700">
                    {fmt(r.createdAt)}
                  </td>
                  <td className="px-3.5 py-3.5">
                    <select
                      className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold"
                      value={r.status}
                      onChange={(e) => setStatus(r._id, e.target.value)}
                      aria-label="Status"
                    >
                      {STATUSES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3.5 py-3.5">
                    <button
                      className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-900 hover:border-zinc-950"
                      onClick={() => inspect(r._id)}
                    >
                      <Eye size={13} /> Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </Table>
            <Pager
              meta={list.data.meta}
              setPage={(n) => setP({ ...p, page: n })}
            />
          </div>
        )}
      </Panel>

      {open && (
        <Modal
          title={open.respondentName || open.reference}
          subtitle={`${open.formTitle} · ${open.reference}`}
          onClose={() => setOpen(null)}
        >
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-zinc-600">Status:</span>
            <select
              className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold"
              value={open.status}
              onChange={(e) => setStatus(open._id, e.target.value)}
            >
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <span className="ml-auto font-mono text-[11px] text-zinc-500">
              {fmt(open.createdAt)}
            </span>
          </div>
          <dl className="grid gap-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-sm">
            {open.answers.map((a) => (
              <div key={a.key}>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  {a.label}
                </dt>
                <dd className="mt-0.5 whitespace-pre-wrap break-words font-medium text-zinc-950">
                  {a.file ? (
                    <a
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold hover:border-zinc-950"
                      target="_blank"
                      rel="noreferrer"
                      href={`${API_URL}/form-submissions/${open._id}/files/${a.key}`}
                    >
                      <Download size={13} /> {a.file.originalName}{" "}
                      <span className="font-normal text-zinc-500">
                        ({Math.max(1, Math.round(a.file.size / 1024))} KB)
                      </span>
                    </a>
                  ) : (
                    answerText(a) || "—"
                  )}
                </dd>
              </div>
            ))}
          </dl>
          {admin?.role === "SUPER_ADMIN" && (
            <div className="mt-6 border-t border-zinc-200 pt-4 text-right">
              <button
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline"
                onClick={() =>
                  window.confirm(
                    "Delete this response and its files permanently?",
                  ) &&
                  act(async () => {
                    await adminDelete("form-submissions", open._id);
                    setOpen(null);
                  })
                }
              >
                <Trash2 size={14} /> Delete response permanently
              </button>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

/* ───────────── screen ───────────── */
export default function AdminForms({ admin }) {
  const [tab, setTab] = useState("forms");
  const [focus, setFocus] = useState("");
  return (
    <div className="space-y-4">
      <div className="flex gap-1.5">
        {[
          ["forms", "Forms"],
          ["responses", "Responses"],
        ].map(([k, l]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${tab === k ? "bg-zinc-950 text-white" : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400"}`}
          >
            {l}
          </button>
        ))}
      </div>
      {tab === "forms" ? (
        <FormsList
          onResponses={(id) => {
            setFocus(id);
            setTab("responses");
          }}
        />
      ) : (
        <Responses admin={admin} initialForm={focus} />
      )}
    </div>
  );
}
