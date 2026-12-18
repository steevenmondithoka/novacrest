import crypto from "crypto";
import path from "path";
import CustomForm, { OPTION_TYPES } from "../models/CustomForm.js";
import FormSubmission from "../models/FormSubmission.js";
import {
  ApiError,
  asyncHandler,
  ok,
  created,
  uniqueSlug,
  reference,
  escapeRegex,
  dateRange,
  listQuery,
  sendExport,
  safeCell,
  logActivity,
} from "../utils/helpers.js";
import {
  saveFile,
  deleteFile,
  sendPrivateFile,
} from "../services/fileService.js";

/* ───────────── Form definitions (admin builds them, students read them) ───────────── */

// Gives every field a permanent key. Submissions are saved against the key,
// so renaming a label later never loses data.
const prepareFields = (fields) => {
  if (fields.filter((f) => f.type === "file").length > 10)
    throw new ApiError(422, "A form can have at most 10 file upload fields.");
  const seen = new Set();
  return fields.map((f) => {
    let key = f.key;
    if (!key || seen.has(key))
      key = `q_${crypto.randomBytes(4).toString("hex")}`;
    seen.add(key);
    return {
      ...f,
      key,
      options: OPTION_TYPES.includes(f.type)
        ? [...new Set(f.options || [])]
        : [],
    };
  });
};

export const listForms = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.search)
    filter.title = new RegExp(
      escapeRegex(String(req.query.search).slice(0, 60)),
      "i",
    );
  const out = await listQuery(CustomForm, {
    filter,
    query: req.query,
    sortable: ["createdAt", "title"],
  });
  const counts = await FormSubmission.aggregate([
    { $match: { form: { $in: out.items.map((f) => f._id) } } },
    { $group: { _id: "$form", n: { $sum: 1 } } },
  ]);
  const byForm = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  out.items = out.items.map((f) => ({
    ...f.toJSON(),
    responses: byForm[String(f._id)] || 0,
  }));
  ok(res, out);
});

// Public: only live forms. An admin can open drafts too (for preview).
export const getForm = asyncHandler(async (req, res) => {
  const form = await CustomForm.findOne({
    slug: req.params.slug,
    ...(req.admin ? {} : { isActive: true }),
  });
  if (!form) throw new ApiError(404, "This form is not available.");
  ok(res, { form });
});

export const createForm = asyncHandler(async (req, res) => {
  const b = req.body;
  const form = await CustomForm.create({
    ...b,
    closesAt: b.closesAt || undefined,
    fields: prepareFields(b.fields),
    slug: await uniqueSlug(CustomForm, b.title),
  });
  logActivity(req, "create", "CustomForm", form._id);
  created(res, { form }, "Form created");
});

export const updateForm = asyncHandler(async (req, res) => {
  const form = await CustomForm.findById(req.params.id);
  if (!form) throw new ApiError(404, "Form not found.");
  const b = req.body;
  // The slug is NOT regenerated on rename: links already shared with students must keep working.
  Object.assign(form, b, {
    closesAt: b.closesAt || undefined,
    fields: prepareFields(b.fields),
  });
  await form.save();
  logActivity(req, "update", "CustomForm", form._id);
  ok(res, { form }, "Form updated");
});

export const deleteForm = asyncHandler(async (req, res) => {
  const form = await CustomForm.findById(req.params.id);
  if (!form) throw new ApiError(404, "Form not found.");
  if (await FormSubmission.exists({ form: form._id }))
    throw new ApiError(
      409,
      "This form has responses. Switch it off instead of deleting it.",
    );
  await form.deleteOne();
  logActivity(req, "delete", "CustomForm", form._id);
  ok(res, {}, "Form deleted");
});

/* ───────────── Student submission ───────────── */

const EXT = {
  image: [".jpg", ".jpeg", ".png"],
  pdf: [".pdf"],
  document: [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"],
};
const ACCEPT_LABEL = {
  image: "JPG or PNG image",
  pdf: "PDF file",
  document: "PDF, Word, JPG or PNG file",
};

// Validates the student's answers against the form definition stored in the
// database. Nothing the browser sends is trusted: keys, option lists and file
// rules all come from the saved form.
function checkAnswers(form, raw, files) {
  const errors = [];
  const clean = [];
  for (const f of form.fields) {
    const need = () => errors.push(`${f.label} is required`);
    const bad = (why) => errors.push(`${f.label}: ${why}`);

    if (f.type === "file") {
      const file = files[f.key];
      if (!file) {
        if (f.required) need();
        continue;
      }
      if (
        !EXT[f.accept].includes(path.extname(file.originalname).toLowerCase())
      )
        bad(`upload a ${ACCEPT_LABEL[f.accept]}`);
      else clean.push({ f, file });
      continue;
    }

    const v = raw[f.key];

    if (f.type === "checkbox") {
      const arr = Array.isArray(v) ? v.map(String) : [];
      if (!arr.length) {
        if (f.required) need();
        continue;
      }
      if (!arr.every((x) => f.options.includes(x))) bad("invalid choice");
      else clean.push({ f, value: [...new Set(arr)] });
      continue;
    }

    if (v !== undefined && v !== null && typeof v === "object") {
      bad("invalid value");
      continue;
    }
    const s = v === undefined || v === null ? "" : String(v).trim();
    if (!s) {
      if (f.required) need();
      continue;
    }

    let value = s;
    switch (f.type) {
      case "text":
        if (s.length > 300) bad("too long (max 300 characters)");
        break;
      case "textarea":
        if (s.length > 3000) bad("too long (max 3000 characters)");
        break;
      case "email":
        value = s.toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || s.length > 150)
          bad("enter a valid email address");
        break;
      case "tel":
        value = s.replace(/[\s-]/g, "");
        if (!/^(\+91)?[6-9]\d{9}$/.test(value))
          bad("enter a valid 10-digit Indian mobile number");
        break;
      case "number":
        if (s.length > 30 || !Number.isFinite(Number(s)))
          bad("enter a valid number");
        break;
      case "date":
        if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(s)))
          bad("enter a valid date");
        break;
      case "select":
      case "radio":
        if (!f.options.includes(s)) bad("choose one of the listed options");
        break;
    }
    if (!errors.some((e) => e.startsWith(`${f.label}:`)))
      clean.push({ f, value });
  }
  return { errors, clean };
}

export const submitForm = asyncHandler(async (req, res) => {
  const b = req.body || {};
  if (b.hp)
    // honeypot: bots fill it, people never see it
    return created(
      res,
      { reference: "RECEIVED" },
      "Response submitted successfully",
    );

  const form = await CustomForm.findOne({
    slug: req.params.slug,
    isActive: true,
  });
  if (!form) throw new ApiError(404, "This form is not available.");
  if (!form.isOpen)
    throw new ApiError(422, "This form is no longer accepting responses.");

  let raw = {};
  try {
    raw = JSON.parse(b.answers || "{}");
  } catch {
    throw new ApiError(400, "Malformed answers.");
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) raw = {};

  const files = {};
  for (const file of req.files || []) {
    if (
      files[file.fieldname] ||
      !form.fields.some((f) => f.type === "file" && f.key === file.fieldname)
    )
      throw new ApiError(422, "Unexpected file upload.");
    files[file.fieldname] = file;
  }

  const { errors, clean } = checkAnswers(form, raw, files);
  if (errors.length) throw new ApiError(422, errors.join(". "));
  if (!clean.length) throw new ApiError(422, "Please fill in the form.");

  const saved = [];
  let sub;
  try {
    const answers = [];
    for (const c of clean) {
      const a = { key: c.f.key, label: c.f.label, type: c.f.type };
      if (c.file) {
        a.file = await saveFile(c.file, { folder: "forms", isPrivate: true });
        saved.push(a.file);
      } else a.value = c.value;
      answers.push(a);
    }
    const nameAns = answers.find(
      (a) =>
        a.type === "text" &&
        /name/i.test(a.label) &&
        !/college|school|university|institut|company|father|mother|parent/i.test(
          a.label,
        ),
    );
    sub = await FormSubmission.create({
      reference: reference("FRM"),
      form: form._id,
      formTitle: form.title,
      respondentName: nameAns?.value || "",
      respondentEmail: answers.find((a) => a.type === "email")?.value || "",
      answers,
    });
  } catch (e) {
    await Promise.all(saved.map(deleteFile));
    throw e;
  }
  created(res, { reference: sub.reference }, "Response submitted successfully");
});

/* ───────────── Responses (admin) ───────────── */

const buildFilter = (q) => {
  const f = { ...dateRange(q) };
  if (q.form) f.form = String(q.form);
  if (q.status) f.status = String(q.status);
  if (q.search) {
    const r = new RegExp(escapeRegex(String(q.search).slice(0, 60)), "i");
    f.$or = ["respondentName", "respondentEmail", "reference"].map((k) => ({
      [k]: r,
    }));
  }
  return f;
};

export const listSubmissions = asyncHandler(async (req, res) =>
  ok(
    res,
    await listQuery(FormSubmission, {
      filter: buildFilter(req.query),
      query: req.query,
      sortable: ["createdAt", "respondentName", "status"],
      select: "-answers", // the list only needs the summary; details load on demand
    }),
  ),
);

const findSub = async (id) =>
  (await FormSubmission.findById(id)) ||
  (() => {
    throw new ApiError(404, "Response not found.");
  })();

export const getSubmission = asyncHandler(async (req, res) =>
  ok(res, { submission: await findSub(req.params.id) }),
);

export const setSubmissionStatus = asyncHandler(async (req, res) => {
  const s = await findSub(req.params.id);
  s.status = req.body.status;
  await s.save();
  logActivity(req, "status", "FormSubmission", s._id, { status: s.status });
  ok(res, { submission: s }, "Status updated");
});

export const downloadSubmissionFile = asyncHandler(async (req, res) => {
  const s = await findSub(req.params.id);
  const a = s.answers.find((x) => x.key === req.params.key && x.file);
  if (!a) throw new ApiError(404, "File not found.");
  logActivity(req, "download-file", "FormSubmission", s._id);
  await sendPrivateFile(res, a.file);
});

export const deleteSubmission = asyncHandler(async (req, res) => {
  const s = await findSub(req.params.id);
  await Promise.all(
    s.answers.filter((a) => a.file).map((a) => deleteFile(a.file)),
  );
  await s.deleteOne();
  logActivity(req, "delete", "FormSubmission", s._id);
  ok(res, {}, "Response deleted");
});

// One column per question, in the form's order. Needs a form because every form has different questions.
export const exportSubmissions = asyncHandler(async (req, res) => {
  if (!req.query.form) throw new ApiError(422, "Choose a form to export.");
  const form = await CustomForm.findById(req.query.form);
  if (!form) throw new ApiError(404, "Form not found.");
  const subs = await FormSubmission.find(buildFilter(req.query))
    .sort("-createdAt")
    .limit(10000)
    .lean();
  const cols = new Map(form.fields.map((f) => [f.key, f.label]));
  // Questions that were removed from the form later still appear in old responses.
  for (const s of subs)
    for (const a of s.answers)
      if (!cols.has(a.key)) cols.set(a.key, `${a.label} (removed)`);
  const labels = new Map();
  const colName = (key) => {
    let n = cols.get(key);
    if (labels.has(n) && labels.get(n) !== key) n = `${n} [${key}]`;
    labels.set(n, key);
    return n;
  };
  const names = [...cols.keys()].map((k) => [k, colName(k)]);
  const rows = subs.map((s) => {
    const row = {
      Reference: s.reference,
      Date: s.createdAt.toISOString().slice(0, 10),
      Name: s.respondentName,
      Email: s.respondentEmail,
      Status: s.status,
    };
    for (const [k, n] of names) {
      const a = s.answers.find((x) => x.key === k);
      row[n] = a?.file
        ? a.file.originalName
        : Array.isArray(a?.value)
          ? a.value.join("; ")
          : (a?.value ?? "");
    }
    return Object.fromEntries(
      Object.entries(row).map(([k, v]) => [k, safeCell(v)]),
    );
  });
  sendExport(res, rows, `form-${form.slug}`, req.query.format);
});
