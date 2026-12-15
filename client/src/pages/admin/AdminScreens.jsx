import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Loader2,
  Plus,
  X,
  Download,
  Search,
  Inbox,
  CheckCircle2,
  Clock,
  Users,
  Briefcase,
  FileSpreadsheet,
  Trash2,
  Eye,
  EyeOff,
  Edit3,
  Shield,
  UploadCloud,
  ArrowUpRight,
  Copy,
  Check,
  Mail,
  Phone,
  BarChart2,
  TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { API_URL, errorMessage, toFormData, fileUrl } from "../../services/api";
import {
  getDashboard,
  adminList,
  adminSave,
  adminDelete,
  adminPatch,
} from "../../services/dashboardService";
import { getSiteSettings } from "../../services/contentService";
import { changePassword } from "../../services/authService";

const ENQ = [
  "New",
  "Contacted",
  "In Discussion",
  "Quotation Sent",
  "In Progress",
  "Completed",
  "Closed",
];
const APP = [
  "Received",
  "Under Review",
  "Shortlisted",
  "Interview",
  "Selected",
  "Rejected",
];
const PRI = ["Low", "Medium", "High"];
const OPP = [
  "Full-Time Jobs",
  "Internships",
  "Graduate Engineer Trainee",
  "Training Programs",
  "Industry Collaborations",
  "Career Guidance",
];
const EMP = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Training",
  "Not applicable",
];
const PROJ = [
  "Architectural Projects",
  "Interior Design",
  "Exterior Design",
  "Training Initiatives",
  "Professional Activities",
];
const UPD = ["Career", "Internship", "Architecture", "Training", "Company"];

const fmt = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

const STATUS_TONE = {
  New: "bg-blue-50 text-blue-700 border-blue-200",
  Received: "bg-blue-50 text-blue-700 border-blue-200",
  Contacted: "bg-amber-50 text-amber-800 border-amber-200",
  "Under Review": "bg-amber-50 text-amber-800 border-amber-200",
  "In Discussion": "bg-purple-50 text-purple-700 border-purple-200",
  Shortlisted: "bg-indigo-50 text-indigo-700 border-indigo-200",
  "Quotation Sent": "bg-cyan-50 text-cyan-700 border-cyan-200",
  Interview: "bg-cyan-50 text-cyan-700 border-cyan-200",
  "In Progress": "bg-zinc-900 text-white border-zinc-900",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Selected: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Closed: "bg-zinc-100 text-zinc-600 border-zinc-200",
  Rejected: "bg-red-50 text-red-700 border-red-200",
  High: "bg-red-50 text-red-700 border-red-200",
  Medium: "bg-amber-50 text-amber-800 border-amber-200",
  Low: "bg-zinc-100 text-zinc-600 border-zinc-200",
};

const Badge = ({ value }) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_TONE[value] || "border-zinc-200 bg-zinc-100 text-zinc-700"}`}
  >
    {value}
  </span>
);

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

function CopyBtn({ value, label = "Copy" }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(String(value));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1 font-mono text-[10px] font-medium text-zinc-700 transition hover:border-zinc-950"
    >
      {copied ? (
        <Check size={11} className="text-emerald-600" />
      ) : (
        <Copy size={11} />
      )}
      {copied ? "Copied" : label}
    </button>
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

const Sel = ({ value, options, onChange }) => (
  <select
    className={`rounded-full border px-3 py-1 text-xs font-semibold focus:outline-none ${STATUS_TONE[value] || "border-zinc-200 bg-white"}`}
    value={value}
    onChange={(e) => onChange(e.target.value)}
  >
    {options.map((o) => (
      <option key={o} className="bg-white text-zinc-950">
        {o}
      </option>
    ))}
  </select>
);

const exportUrl = (path, params, format) =>
  `${API_URL}${path}?${new URLSearchParams({ ...Object.fromEntries(Object.entries(params).filter(([, v]) => v)), format })}`;

// ---------- Dashboard & Reports ----------
const KPI_META = {
  totalEnquiries: {
    label: "Total Enquiries",
    Icon: Inbox,
    accent: "bg-zinc-950 text-white",
    tab: 1,
  },
  newEnquiries: {
    label: "New Enquiries",
    Icon: Inbox,
    accent: "bg-zinc-100 text-zinc-900",
    tab: 1,
  },
  pendingEnquiries: {
    label: "In Progress",
    Icon: Clock,
    accent: "bg-amber-50 text-amber-700",
    tab: 1,
  },
  completedEnquiries: {
    label: "Completed",
    Icon: CheckCircle2,
    accent: "bg-emerald-50 text-emerald-700",
    tab: 1,
  },
  totalApplications: {
    label: "Total Applications",
    Icon: Users,
    accent: "bg-zinc-950 text-white",
    tab: 2,
  },
  newApplications: {
    label: "New Applications",
    Icon: Users,
    accent: "bg-blue-50 text-blue-700",
    tab: 2,
  },
  activeOpportunities: {
    label: "Active Roles",
    Icon: Briefcase,
    accent: "bg-emerald-50 text-emerald-700",
    tab: 3,
  },
  closedOpportunities: {
    label: "Closed Roles",
    Icon: Briefcase,
    accent: "bg-zinc-100 text-zinc-600",
    tab: 3,
  },
};

const Chart = ({ title, data, x, fill = "#18181b", type = "bar" }) => (
  <Panel>
    <div className="mb-4 flex items-center justify-between">
      <h3 className="text-xl font-semibold text-zinc-950">{title}</h3>
      <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
        12-Month Trend
      </span>
    </div>
    <div className="h-64">
      <ResponsiveContainer>
        {type === "area" ? (
          <AreaChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e4e4e7"
            />
            <XAxis
              dataKey={x}
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              allowDecimals={false}
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e4e4e7",
                fontSize: "12px",
              }}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke={fill}
              strokeWidth={2.5}
              fill={fill}
              fillOpacity={0.12}
            />
          </AreaChart>
        ) : (
          <BarChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e4e4e7"
            />
            <XAxis
              dataKey={x}
              fontSize={11}
              tickLine={false}
              axisLine={false}
              interval={0}
              angle={x === "opportunity" ? -18 : 0}
              height={x === "opportunity" ? 60 : 30}
            />
            <YAxis
              allowDecimals={false}
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(24,24,27,0.04)" }}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e4e4e7",
                fontSize: "12px",
              }}
            />
            <Bar dataKey="count" fill={fill} radius={[8, 8, 0, 0]} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  </Panel>
);

export function Overview({ onNavigate }) {
  const [chartType, setChartType] = useState("bar");
  const { data, loading, error, reload } = useLoad(getDashboard, []);
  const { data: recentEnq } = useLoad(
    () => adminList("enquiries", { limit: 4 }),
    [],
  );
  const { data: recentApp } = useLoad(
    () => adminList("applications", { limit: 4 }),
    [],
  );

  if (loading) return <Busy />;
  if (error) return <Err msg={error} retry={reload} />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(data.stats).map(([k, v]) => {
          const m = KPI_META[k] || {
            label: k,
            Icon: Inbox,
            accent: "bg-zinc-900 text-white",
            tab: 0,
          };
          return (
            <button
              key={k}
              type="button"
              onClick={() => onNavigate?.(m.tab)}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-950 hover:shadow-md"
            >
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  {m.label}
                </p>
                <p className="mt-1 font-display text-4xl font-semibold text-zinc-950">
                  {v}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 group-hover:text-zinc-900">
                  Manage <ArrowUpRight size={11} />
                </span>
              </div>
              <span
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${m.accent}`}
              >
                <m.Icon size={20} />
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-zinc-500">
          Monthly Activity Breakdown
        </p>
        <div className="inline-flex rounded-full border border-zinc-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setChartType("bar")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              chartType === "bar"
                ? "bg-zinc-950 text-white"
                : "text-zinc-600 hover:text-zinc-950"
            }`}
          >
            <BarChart2 size={13} /> Bar View
          </button>
          <button
            type="button"
            onClick={() => setChartType("area")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              chartType === "area"
                ? "bg-zinc-950 text-white"
                : "text-zinc-600 hover:text-zinc-950"
            }`}
          >
            <TrendingUp size={13} /> Trend View
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Chart
          title="Enquiries per month"
          data={data.monthlyEnquiries}
          x="month"
          fill="#18181b"
          type={chartType}
        />
        <Chart
          title="Applications per month"
          data={data.monthlyApplications}
          x="month"
          fill="#71717a"
          type={chartType}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xl font-semibold text-zinc-950">
              Recent Enquiries
            </h3>
            <button
              type="button"
              onClick={() => onNavigate?.(1)}
              className="text-xs font-semibold text-zinc-700 hover:underline"
            >
              View all →
            </button>
          </div>
          {!recentEnq?.items?.length ? (
            <p className="py-6 text-sm text-zinc-500">No enquiries yet.</p>
          ) : (
            <div className="divide-y divide-zinc-100">
              {recentEnq.items.map((e) => (
                <div
                  key={e._id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-950">
                      {e.name}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {e.service} · {fmt(e.createdAt)}
                    </p>
                  </div>
                  <Badge value={e.status} />
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xl font-semibold text-zinc-950">
              Recent Applications
            </h3>
            <button
              type="button"
              onClick={() => onNavigate?.(2)}
              className="text-xs font-semibold text-zinc-700 hover:underline"
            >
              View all →
            </button>
          </div>
          {!recentApp?.items?.length ? (
            <p className="py-6 text-sm text-zinc-500">No applications yet.</p>
          ) : (
            <div className="divide-y divide-zinc-100">
              {recentApp.items.map((a) => (
                <div
                  key={a._id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-950">
                      {a.name}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {a.opportunityTitle} · {fmt(a.createdAt)}
                    </p>
                  </div>
                  <Badge value={a.status} />
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

export function Reports() {
  const { data, loading, error, reload } = useLoad(getDashboard, []);
  if (loading) return <Busy />;
  if (error) return <Err msg={error} retry={reload} />;

  const link = (label, path, f) => (
    <a
      className="btn-navy !py-2.5 text-xs"
      href={exportUrl(path, {}, f)}
      target="_blank"
      rel="noreferrer"
    >
      <FileSpreadsheet size={15} />
      {label}
    </a>
  );

  return (
    <div className="space-y-6">
      <Panel>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-xl font-semibold text-zinc-950">
              Export Operations Data
            </h3>
            <p className="text-xs text-zinc-500">
              Download filtered enquiry and applicant records in CSV or Excel
              format.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {link("Enquiries (CSV)", "/enquiries/export", "csv")}
            {link("Enquiries (Excel)", "/enquiries/export", "xlsx")}
            {link("Applications (CSV)", "/applications/export", "csv")}
            {link("Applications (Excel)", "/applications/export", "xlsx")}
          </div>
        </div>
      </Panel>
      <Chart
        title="Applications by opportunity"
        data={data.applicationsByOpportunity}
        x="opportunity"
        fill="#18181b"
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Chart
          title="Enquiries per month"
          data={data.monthlyEnquiries}
          x="month"
          fill="#18181b"
        />
        <Chart
          title="Applications per month"
          data={data.monthlyApplications}
          x="month"
          fill="#71717a"
        />
      </div>
    </div>
  );
}

// ---------- Full-Screen Portaled Drawer & Modal ----------
function Drawer({ title, subtitle, onClose, children }) {
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[100] flex justify-end bg-zinc-950/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-zinc-200 bg-zinc-50 px-6 py-5">
          <div>
            {subtitle && (
              <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                {subtitle}
              </p>
            )}
            <h2 className="mt-0.5 text-2xl font-semibold text-zinc-950">
              {title}
            </h2>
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

function Modal({ title, subtitle, onClose, children }) {
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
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

function InboxScreen({
  resource,
  statuses,
  quickFilters,
  columns,
  detail,
  admin,
  exportPath,
}) {
  const [p, setP] = useState({ page: 1, search: "", status: "" });
  const [open, setOpen] = useState(null);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");

  const { data, loading, error, reload } = useLoad(
    () => adminList(resource, { ...p, limit: 10 }),
    [p.page, p.search, p.status],
  );

  const act = async (fn) => {
    setMsg("");
    try {
      await fn();
      reload();
    } catch (e) {
      setMsg(errorMessage(e));
    }
  };

  const upd = (id, field, value) =>
    act(async () => {
      const r = await adminPatch(`/${resource}/${id}/${field}`, {
        [field]: value,
      });
      setOpen((o) => (o && o._id === id ? r.enquiry || r.application : o));
    });

  return (
    <div className="space-y-4">
      <Panel className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[220px] flex-1">
            <Search
              className="absolute left-3.5 top-3 text-zinc-400"
              size={16}
            />
            <input
              className="input bg-zinc-50 pl-10 focus:bg-white"
              placeholder="Search name, email, reference…"
              aria-label="Search"
              onChange={(e) => setP({ ...p, search: e.target.value, page: 1 })}
            />
          </label>
          <select
            className="input max-w-[200px] bg-zinc-50 focus:bg-white"
            aria-label="Filter by status"
            value={p.status}
            onChange={(e) => setP({ ...p, status: e.target.value, page: 1 })}
          >
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <div className="ml-auto flex gap-2">
            <a
              className="btn-gold !px-4 !py-2 text-xs"
              target="_blank"
              rel="noreferrer"
              href={exportUrl(exportPath, p, "csv")}
            >
              <Download size={14} /> CSV
            </a>
            <a
              className="btn-navy !px-4 !py-2 text-xs"
              target="_blank"
              rel="noreferrer"
              href={exportUrl(exportPath, p, "xlsx")}
            >
              <Download size={14} /> Excel
            </a>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-zinc-100 pt-3">
          {["", ...quickFilters].map((st) => (
            <button
              key={st || "All"}
              type="button"
              onClick={() => setP({ ...p, status: st, page: 1 })}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                p.status === st
                  ? "bg-zinc-950 text-white"
                  : "border border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-400"
              }`}
            >
              {st || "All"}
            </button>
          ))}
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
        {loading ? (
          <Busy />
        ) : error ? (
          <div className="p-5">
            <Err msg={error} retry={reload} />
          </div>
        ) : !data.items.length ? (
          <p className="py-14 text-center text-sm text-zinc-500">
            No matching records found.
          </p>
        ) : (
          <div className="p-4">
            <Table head={[...columns.map((c) => c[1]), "Status", "Action"]}>
              {data.items.map((r) => (
                <tr key={r._id} className="transition hover:bg-zinc-50">
                  {columns.map(([k, , f], idx) => (
                    <td
                      key={k}
                      className={`px-3.5 py-3.5 ${idx === 0 ? "font-mono text-xs font-medium text-zinc-900" : "text-sm text-zinc-700"}`}
                    >
                      {f ? f(r[k]) : r[k]}
                    </td>
                  ))}
                  <td className="px-3.5 py-3.5">
                    <Sel
                      value={r.status}
                      options={statuses}
                      onChange={(v) => upd(r._id, "status", v)}
                    />
                  </td>
                  <td className="px-3.5 py-3.5">
                    <button
                      className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-900 transition hover:border-zinc-950"
                      onClick={() => setOpen(r)}
                    >
                      <Eye size={13} /> Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </Table>
            <Pager meta={data.meta} setPage={(n) => setP({ ...p, page: n })} />
          </div>
        )}
      </Panel>

      {open && (
        <Drawer
          title={open.name}
          subtitle={`${open.reference} · ${open.status}`}
          onClose={() => setOpen(null)}
        >
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <CopyBtn value={open.reference} label="Copy Ref" />
            {open.email && (
              <a
                href={`mailto:${open.email}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-800 hover:border-zinc-950"
              >
                <Mail size={12} /> Email
              </a>
            )}
            {open.mobile && (
              <a
                href={`tel:${open.mobile}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-800 hover:border-zinc-950"
              >
                <Phone size={12} /> Call
              </a>
            )}
          </div>

          <dl className="grid gap-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-sm sm:grid-cols-2">
            {detail(open).map(([k, v]) => (
              <div
                key={k}
                className={
                  k === "Description" || k === "Additional info"
                    ? "sm:col-span-2"
                    : ""
                }
              >
                <dt className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  {k}
                </dt>
                <dd className="mt-0.5 break-words font-medium text-zinc-950">
                  {v || "—"}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-600">
                Status:
              </span>
              <Sel
                value={open.status}
                options={statuses}
                onChange={(v) => upd(open._id, "status", v)}
              />
            </div>

            {resource === "enquiries" && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-zinc-600">
                  Priority:
                </span>
                <Sel
                  value={open.priority}
                  options={PRI}
                  onChange={(v) => upd(open._id, "priority", v)}
                />
              </div>
            )}

            {resource === "enquiries" && open.file && (
              <a
                className="btn-navy ml-auto !py-2 text-xs"
                target="_blank"
                rel="noreferrer"
                href={`${API_URL}/enquiries/${open._id}/document`}
              >
                <Download size={14} /> Attachment
              </a>
            )}
            {resource === "applications" && (
              <a
                className="btn-navy ml-auto !py-2 text-xs"
                target="_blank"
                rel="noreferrer"
                href={`${API_URL}/applications/${open._id}/resume`}
              >
                <Download size={14} /> Download Resume
              </a>
            )}
          </div>

          {resource === "enquiries" && (
            <div className="mt-6 border-t border-zinc-200 pt-5">
              <h3 className="text-lg font-semibold text-zinc-950">
                Internal Remarks
              </h3>
              <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto text-sm">
                {!open.remarks?.length && (
                  <li className="text-xs text-zinc-500">
                    No internal notes added yet.
                  </li>
                )}
                {open.remarks?.map((r, k) => (
                  <li
                    key={k}
                    className="rounded-xl border border-zinc-200 bg-zinc-50 p-3"
                  >
                    <p className="text-zinc-900">{r.text}</p>
                    <span className="mt-1 block font-mono text-[10px] text-zinc-500">
                      {r.by} · {fmt(r.at)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex gap-2">
                <input
                  className="input bg-zinc-50 focus:bg-white"
                  placeholder="Write an internal note…"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <button
                  className="btn-navy !px-5 text-xs"
                  disabled={!note.trim()}
                  onClick={() =>
                    act(async () => {
                      const r = await adminPatch(
                        `/enquiries/${open._id}/remarks`,
                        { text: note },
                      );
                      setOpen(r.enquiry);
                      setNote("");
                    })
                  }
                >
                  Add Note
                </button>
              </div>
            </div>
          )}

          {admin.role === "SUPER_ADMIN" && (
            <div className="mt-8 border-t border-zinc-200 pt-4 text-right">
              <button
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline"
                onClick={() =>
                  window.confirm("Delete this record permanently?") &&
                  act(async () => {
                    await adminDelete(resource, open._id);
                    setOpen(null);
                  })
                }
              >
                <Trash2 size={14} /> Delete record permanently
              </button>
            </div>
          )}
        </Drawer>
      )}
    </div>
  );
}

export const Enquiries = ({ admin }) => (
  <InboxScreen
    admin={admin}
    resource="enquiries"
    statuses={ENQ}
    quickFilters={["New", "Contacted", "In Progress", "Completed"]}
    exportPath="/enquiries/export"
    columns={[
      ["reference", "Reference"],
      ["name", "Client Name"],
      ["service", "Service"],
      ["priority", "Priority", (v) => <Badge value={v} />],
      ["createdAt", "Date", fmt],
    ]}
    detail={(e) => [
      ["Name", e.name],
      ["Mobile", e.mobile],
      ["Email", e.email],
      ["Service", e.service],
      ["Location", e.location],
      ["Source", e.source],
      ["Description", e.description],
    ]}
  />
);

export const Applications = ({ admin }) => (
  <InboxScreen
    admin={admin}
    resource="applications"
    statuses={APP}
    quickFilters={["Received", "Shortlisted", "Interview", "Selected"]}
    exportPath="/applications/export"
    columns={[
      ["reference", "Reference"],
      ["name", "Applicant"],
      ["opportunityTitle", "Opportunity"],
      ["graduationYear", "Grad Year"],
      ["createdAt", "Date", fmt],
    ]}
    detail={(a) => [
      ["Name", a.name],
      ["Email", a.email],
      ["Mobile", a.mobile],
      ["Opportunity", a.opportunityTitle],
      ["Qualification", a.qualification],
      ["Branch", a.branch],
      ["Graduation year", a.graduationYear],
      ["Additional info", a.info],
    ]}
  />
);

// ---------- Generic Resource Manager ----------
const F = (name, label, type = "text", extra = {}) => ({
  name,
  label,
  type,
  ...extra,
});

function Manager({ resource, columns, fields, singular = "Item" }) {
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const { data, loading, error, reload } = useLoad(
    () => adminList(resource, { all: true, page, limit: 10 }),
    [page],
  );

  const open = (item) => {
    const v = {};
    for (const f of fields) {
      const x = item?.[f.name];
      v[f.name] =
        f.type === "checkbox"
          ? f.name === "publish"
            ? Boolean(
                item?.publishedAt && new Date(item.publishedAt) <= new Date(),
              )
            : (x ?? f.default ?? false)
          : f.type === "list"
            ? (x || []).join("\n")
            : f.type === "date"
              ? x
                ? String(x).slice(0, 10)
                : ""
              : f.type === "datetime"
                ? x
                  ? new Date(x).toISOString().slice(0, 16)
                  : ""
                : f.type === "file" || f.type === "files"
                  ? null
                  : (x ?? "");
    }
    setErr("");
    setForm({
      id: item?._id,
      existingGallery: item?.gallery || [],
      removeGallery: [],
      v,
    });
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const body = {};
    for (const f of fields) {
      const x = form.v[f.name];
      body[f.name] =
        f.type === "checkbox"
          ? String(!!x)
          : f.type === "list"
            ? JSON.stringify(
                x
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
              )
            : f.type === "files"
              ? x?.length
                ? [...x]
                : undefined
              : x;
    }
    if (form.removeGallery?.length) {
      body.removeGallery = JSON.stringify(form.removeGallery);
    }
    try {
      await adminSave(resource, form.id, toFormData(body));
      setForm(null);
      reload();
    } catch (x) {
      setErr(errorMessage(x));
    }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className="btn-navy" onClick={() => open(null)}>
          <Plus size={16} /> Add {singular}
        </button>
      </div>

      <Panel className="overflow-hidden !p-0">
        {loading ? (
          <Busy />
        ) : error ? (
          <div className="p-5">
            <Err msg={error} retry={reload} />
          </div>
        ) : !data.items.length ? (
          <p className="py-14 text-center text-sm text-zinc-500">
            No entries created yet.
          </p>
        ) : (
          <div className="p-4">
            <Table head={[...columns.map((c) => c[1]), "Actions"]}>
              {data.items.map((r) => (
                <tr key={r._id} className="transition hover:bg-zinc-50">
                  {columns.map(([k, , f]) => (
                    <td key={k} className="px-3.5 py-3.5 text-sm text-zinc-700">
                      {f ? f(r[k], r) : r[k]}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-3.5 py-3.5">
                    <div className="flex items-center gap-3">
                      <button
                        className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-900 hover:border-zinc-950"
                        onClick={() => open(r)}
                      >
                        <Edit3 size={12} /> Edit
                      </button>
                      <button
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                        onClick={async () => {
                          if (!window.confirm("Delete this item?")) return;
                          try {
                            await adminDelete(resource, r._id);
                            reload();
                          } catch (x) {
                            alert(errorMessage(x));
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

      {form && (
        <Modal
          title={form.id ? `Edit ${singular}` : `New ${singular}`}
          subtitle={resource}
          onClose={() => setForm(null)}
        >
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <div
                key={f.name}
                className={
                  ["textarea", "list", "file", "files"].includes(f.type)
                    ? "sm:col-span-2"
                    : ""
                }
              >
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-700">
                  {f.label}
                  {f.required && " *"}
                  {f.type === "list" && " (one per line)"}
                </label>

                {f.type === "textarea" || f.type === "list" ? (
                  <textarea
                    rows={f.type === "list" ? 3 : 4}
                    className="input bg-zinc-50 focus:bg-white"
                    required={f.required}
                    value={form.v[f.name]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        v: { ...form.v, [f.name]: e.target.value },
                      })
                    }
                  />
                ) : f.type === "select" ? (
                  <select
                    className="input bg-zinc-50 focus:bg-white"
                    required={f.required}
                    value={form.v[f.name]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        v: { ...form.v, [f.name]: e.target.value },
                      })
                    }
                  >
                    <option value="">Select…</option>
                    {f.options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                ) : f.type === "checkbox" ? (
                  <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm font-medium">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-zinc-950"
                      checked={!!form.v[f.name]}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          v: { ...form.v, [f.name]: e.target.checked },
                        })
                      }
                    />
                    Enabled
                  </label>
                ) : f.type === "file" || f.type === "files" ? (
                  <div>
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-3 text-sm hover:border-zinc-950">
                      <UploadCloud size={17} className="text-zinc-700" />
                      <span className="truncate text-zinc-600">
                        {f.type === "files"
                          ? form.v[f.name]?.length
                            ? `${form.v[f.name].length} file(s) selected`
                            : "Choose images…"
                          : form.v[f.name]?.name || "Choose image…"}
                      </span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        multiple={f.type === "files"}
                        className="sr-only"
                        onChange={(e) =>
                          setForm({
                            ...form,
                            v: {
                              ...form.v,
                              [f.name]:
                                f.type === "files"
                                  ? [...e.target.files]
                                  : e.target.files[0],
                            },
                          })
                        }
                      />
                    </label>
                    {f.type === "files" && form.existingGallery?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {form.existingGallery
                          .filter(
                            (g) => !form.removeGallery.includes(g.publicId),
                          )
                          .map((g) => (
                            <div
                              key={g.publicId}
                              className="relative h-16 w-16 overflow-hidden rounded-xl border border-zinc-200"
                            >
                              <img
                                src={fileUrl(g)}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                              <button
                                type="button"
                                aria-label="Remove image"
                                onClick={() =>
                                  setForm({
                                    ...form,
                                    removeGallery: [
                                      ...form.removeGallery,
                                      g.publicId,
                                    ],
                                  })
                                }
                                className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-zinc-950/80 text-white hover:bg-red-600"
                              >
                                <X size={11} />
                              </button>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <input
                    className="input bg-zinc-50 focus:bg-white"
                    type={f.type === "datetime" ? "datetime-local" : f.type}
                    required={f.required}
                    value={form.v[f.name]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        v: { ...form.v, [f.name]: e.target.value },
                      })
                    }
                  />
                )}
              </div>
            ))}

            {err && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700 sm:col-span-2"
              >
                {err}
              </p>
            )}
            <div className="flex justify-end gap-2.5 border-t border-zinc-100 pt-4 sm:col-span-2">
              <button
                type="button"
                onClick={() => setForm(null)}
                className="btn-gold"
              >
                Cancel
              </button>
              <button className="btn-navy" disabled={busy}>
                {busy && <Loader2 size={16} className="animate-spin" />}
                Save {singular}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

const boolBadge = (v, trueLabel = "Active", falseLabel = "Inactive") => (
  <span
    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
      v
        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
        : "border-zinc-200 bg-zinc-100 text-zinc-600"
    }`}
  >
    {v ? trueLabel : falseLabel}
  </span>
);

const ThumbTitle = (field) => (_v, r) => (
  <div className="flex items-center gap-3">
    {r[field]?.url ? (
      <img
        src={fileUrl(r[field])}
        alt=""
        className="h-10 w-10 shrink-0 rounded-xl border border-zinc-200 object-cover"
      />
    ) : (
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-zinc-100 font-mono text-xs font-semibold text-zinc-500">
        {r.title?.slice(0, 2).toUpperCase()}
      </span>
    )}
    <span className="font-semibold text-zinc-950">{r.title}</span>
  </div>
);

export const Opportunities = () => (
  <Manager
    singular="Opportunity"
    resource="opportunities"
    columns={[
      ["title", "Title"],
      ["category", "Category"],
      ["applicationDeadline", "Deadline", fmt],
      ["isActive", "Active", (v) => boolBadge(v, "Active", "Off")],
      ["publishedAt", "Visibility", (v) => boolBadge(v, "Published", "Draft")],
    ]}
    fields={[
      F("title", "Title", "text", { required: true }),
      F("category", "Category", "select", { options: OPP, required: true }),
      F("employmentType", "Employment type", "select", { options: EMP }),
      F("location", "Location"),
      F("qualification", "Qualification"),
      F("applicationDeadline", "Application deadline", "date"),
      F("eligibility", "Eligibility", "textarea"),
      F("description", "Description", "textarea", { required: true }),
      F("responsibilities", "Responsibilities", "list"),
      F("requirements", "Requirements", "list"),
      F("isActive", "Active", "checkbox", { default: true }),
      F("publish", "Published (visible on the website)", "checkbox"),
    ]}
  />
);

export const ServicesAdmin = () => (
  <Manager
    singular="Service"
    resource="services"
    columns={[
      ["title", "Service", ThumbTitle("image")],
      ["displayOrder", "Order"],
      ["isActive", "Status", (v) => boolBadge(v, "Active", "Hidden")],
    ]}
    fields={[
      F("title", "Title", "text", { required: true }),
      F("category", "Category"),
      F("displayOrder", "Display order", "number"),
      F("shortDescription", "Short description", "textarea", {
        required: true,
      }),
      F("fullDescription", "Full description", "textarea"),
      F("features", "Features", "list"),
      F("image", "Image", "file"),
      F("isActive", "Active", "checkbox", { default: true }),
    ]}
  />
);

export const Projects = () => (
  <Manager
    singular="Project"
    resource="projects"
    columns={[
      ["title", "Project", ThumbTitle("coverImage")],
      ["category", "Category"],
      ["featured", "Featured", (v) => boolBadge(v, "Featured", "Standard")],
      ["isPublished", "Status", (v) => boolBadge(v, "Published", "Draft")],
    ]}
    fields={[
      F("title", "Title", "text", { required: true }),
      F("category", "Category", "select", { options: PROJ, required: true }),
      F("location", "Location"),
      F("description", "Description", "textarea", { required: true }),
      F("technologiesOrServices", "Technologies / services", "list"),
      F("coverImage", "Cover image", "file"),
      F("gallery", "Add gallery images", "files"),
      F("featured", "Featured", "checkbox"),
      F("isPublished", "Published", "checkbox"),
    ]}
  />
);

export const Updates = () => (
  <Manager
    singular="Update"
    resource="updates"
    columns={[
      ["title", "Title", ThumbTitle("image")],
      ["category", "Category"],
      ["publishedAt", "Publish date", fmt],
      ["isPublished", "Status", (v) => boolBadge(v, "Published", "Draft")],
    ]}
    fields={[
      F("title", "Title", "text", { required: true }),
      F("category", "Category", "select", { options: UPD, required: true }),
      F("publishedAt", "Publish date (future date schedules it)", "datetime"),
      F("description", "Description", "textarea"),
      F("image", "Image", "file"),
      F("isPublished", "Published", "checkbox"),
    ]}
  />
);

// ---------- Tabbed Website Content & Settings ----------
const SITE_GROUPS = {
  "Hero & About": [
    ["hero.title", "Homepage headline"],
    ["hero.subtitle", "Homepage supporting text", "textarea"],
    ["about.vision", "Vision"],
    ["about.mission", "Mission"],
    ["cta.headline", "Homepage call-to-action headline"],
  ],
  "Contact & Social": [
    ["contact.email", "Contact email"],
    ["contact.phone", "Contact phone"],
    ["contact.website", "Website"],
    ["contact.address", "Address"],
    ["social.linkedin", "LinkedIn URL"],
    ["social.instagram", "Instagram URL"],
    ["social.facebook", "Facebook URL"],
    ["social.youtube", "YouTube URL"],
    ["footer.text", "Footer text"],
  ],
};

const ALL_SITE_FIELDS = Object.values(SITE_GROUPS).flat();

const EDTECH_FIELDS = [
  ["orgCode", "Organization Code (MyInstitute / Classplus)"],
  [
    "learningAppUrl",
    "Custom Domain Web Portal URL (e.g. https://learn.novacrestdevelopers.com)",
  ],
  ["appStoreUrl", "Apple App Store URL (MyInstitute)"],
  ["playStoreUrl", "Google Play Store URL (set once verified)"],
  ["description", "Learning platform description", "textarea"],
];

const get = (o, path) => path.split(".").reduce((a, k) => a?.[k], o) ?? "";

function Fields({ fields, values, set }) {
  return fields.map(([k, label, t]) => (
    <div key={k} className={t ? "sm:col-span-2" : ""}>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-700">
        {label}
      </label>
      {t ? (
        <textarea
          rows={3}
          className="input bg-zinc-50 focus:bg-white"
          value={values[k] ?? ""}
          onChange={(e) => set(k, e.target.value)}
        />
      ) : (
        <input
          className="input bg-zinc-50 focus:bg-white"
          value={values[k] ?? ""}
          onChange={(e) => set(k, e.target.value)}
        />
      )}
    </div>
  ));
}

export function WebsiteContent() {
  const { data, loading, error, reload } = useLoad(getSiteSettings, []);
  const [site, setSite] = useState({});
  const [ed, setEd] = useState({});
  const [tab, setTab] = useState("Hero & About");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (data) {
      setSite(
        Object.fromEntries(ALL_SITE_FIELDS.map(([k]) => [k, get(data, k)])),
      );
      setEd(
        Object.fromEntries(
          EDTECH_FIELDS.map(([k]) => [k, data.edtech[k] ?? ""]),
        ),
      );
    }
  }, [data]);

  if (loading) return <Busy />;
  if (error) return <Err msg={error} retry={reload} />;

  const nest = (flat) =>
    Object.entries(flat).reduce((o, [k, v]) => {
      const [a, b] = k.split(".");
      b ? (o[a] = { ...o[a], [b]: v }) : (o[a] = v);
      return o;
    }, {});

  const submit = async (e, path, body) => {
    e.preventDefault();
    setMsg("");
    try {
      await adminPatch(path, body);
      setMsg("Saved. Changes are now live on the website.");
    } catch (x) {
      setMsg(errorMessage(x));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[...Object.keys(SITE_GROUPS), "EdTech App"].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
              tab === t
                ? "bg-zinc-950 text-white"
                : "border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-950"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {msg && (
        <p
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {msg}
        </p>
      )}

      {tab === "EdTech App" ? (
        <Panel>
          <h3 className="mb-5 text-2xl font-semibold text-zinc-950">
            EdTech App & LMS Configuration
          </h3>
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => submit(e, "/admin/settings/edtech", ed)}
          >
            <Fields
              fields={EDTECH_FIELDS}
              values={ed}
              set={(k, v) => setEd({ ...ed, [k]: v })}
            />
            <div className="pt-2 sm:col-span-2">
              <button className="btn-navy">Save App & LMS Settings</button>
            </div>
          </form>
        </Panel>
      ) : (
        <Panel>
          <h3 className="mb-5 text-2xl font-semibold text-zinc-950">{tab}</h3>
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => submit(e, "/admin/settings/site", nest(site))}
          >
            <Fields
              fields={SITE_GROUPS[tab]}
              values={site}
              set={(k, v) => setSite({ ...site, [k]: v })}
            />
            <div className="pt-2 sm:col-span-2">
              <button className="btn-navy">Save Website Content</button>
            </div>
          </form>
        </Panel>
      )}
    </div>
  );
}

export function AdminSettings({ admin }) {
  const [f, setF] = useState({ currentPassword: "", newPassword: "" });
  const [showPw, setShowPw] = useState(false);
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);

  const go = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await changePassword(f);
      setOk(true);
      setMsg("Password updated successfully.");
      setF({ currentPassword: "", newPassword: "" });
    } catch (x) {
      setOk(false);
      setMsg(errorMessage(x));
    }
  };

  return (
    <div className="grid max-w-4xl gap-6 md:grid-cols-2">
      <Panel>
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-zinc-950 text-white">
            <Shield size={20} />
          </span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              Active Session
            </p>
            <h3 className="text-2xl font-semibold text-zinc-950">
              {admin.name}
            </h3>
          </div>
        </div>
        <div className="mt-5 space-y-2 rounded-2xl bg-zinc-50 p-4 text-sm">
          <p>
            <span className="text-zinc-500">Email:</span>{" "}
            <b className="text-zinc-950">{admin.email}</b>
          </p>
          <p>
            <span className="text-zinc-500">Role:</span>{" "}
            <Badge value={admin.role} />
          </p>
        </div>
      </Panel>

      <Panel>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-2xl font-semibold text-zinc-950">
            Change Password
          </h3>
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-950"
          >
            {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
            {showPw ? "Hide" : "Show"}
          </button>
        </div>
        <form onSubmit={go} className="space-y-3.5">
          <input
            className="input bg-zinc-50 focus:bg-white"
            type={showPw ? "text" : "password"}
            placeholder="Current password"
            autoComplete="current-password"
            required
            value={f.currentPassword}
            onChange={(e) => setF({ ...f, currentPassword: e.target.value })}
          />
          <input
            className="input bg-zinc-50 focus:bg-white"
            type={showPw ? "text" : "password"}
            placeholder="New password (10+ chars, letters & numbers)"
            autoComplete="new-password"
            required
            value={f.newPassword}
            onChange={(e) => setF({ ...f, newPassword: e.target.value })}
          />
          {msg && (
            <p
              role="alert"
              className={`text-xs font-medium ${ok ? "text-emerald-700" : "text-red-600"}`}
            >
              {msg}
            </p>
          )}
          <button className="btn-navy w-full">Update Password</button>
        </form>
      </Panel>
    </div>
  );
}
