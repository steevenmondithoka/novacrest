import Application from "../models/Application.js";
import Opportunity from "../models/Opportunity.js";
import {
  ApiError,
  asyncHandler,
  ok,
  created,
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
import { notifyApplication, notifyStatus } from "../services/emailService.js";
import { NOTIFY_STATUSES } from "../constants/index.js";
import { bustDashboard } from "./dashboardController.js";
export const createApplication = asyncHandler(async (req, res) => {
  const b = req.body;
  if (b.hp)
    return created(
      res,
      { reference: "RECEIVED" },
      "Application submitted successfully",
    );
  const opp = await Opportunity.findOne({
    _id: b.opportunityId,
    isActive: true,
    publishedAt: { $lte: new Date() },
  });
  if (!opp) throw new ApiError(404, "This opportunity is not available.");
  if (!opp.isOpen)
    throw new ApiError(
      422,
      "The application deadline for this opportunity has passed.",
    );
  if (!req.file)
    throw new ApiError(422, "Resume is required (PDF, DOC or DOCX, max 5 MB).");
  if (await Application.exists({ opportunity: opp._id, email: b.email }))
    throw new ApiError(
      409,
      "You have already applied for this opportunity with this email.",
    );
  const resume = await saveFile(req.file, {
    folder: "resumes",
    isPrivate: true,
  });
  let app;
  try {
    app = await Application.create({
      reference: reference("APP"),
      opportunity: opp._id,
      opportunityTitle: opp.title,
      opportunityCategory: opp.category,
      name: b.name,
      email: b.email,
      mobile: b.mobile,
      qualification: b.qualification,
      branch: b.branch,
      graduationYear: b.graduationYear,
      info: b.info,
      resume,
    });
  } catch (e) {
    await deleteFile(resume);
    throw e;
  }
  notifyApplication(app);
  bustDashboard();
  created(
    res,
    { reference: app.reference },
    "Application submitted successfully",
  );
});
const buildFilter = (q) => {
  const f = { ...dateRange(q) };
  for (const k of ["status", "opportunityCategory"])
    if (q[k] || q[k === "opportunityCategory" ? "category" : k])
      f[k] = String(q[k] || q.category);
  if (q.opportunity) f.opportunity = String(q.opportunity);
  if (q.graduationYear) f.graduationYear = Number(q.graduationYear);
  if (q.qualification)
    f.qualification = new RegExp(
      escapeRegex(String(q.qualification).slice(0, 60)),
      "i",
    );
  if (q.search) {
    const r = new RegExp(escapeRegex(String(q.search).slice(0, 60)), "i");
    f.$or = ["name", "email", "mobile", "reference", "opportunityTitle"].map(
      (k) => ({ [k]: r }),
    );
  }
  return f;
};
export const listApplications = asyncHandler(async (req, res) =>
  ok(
    res,
    await listQuery(Application, {
      filter: buildFilter(req.query),
      query: req.query,
      sortable: [
        "createdAt",
        "name",
        "status",
        "graduationYear",
        "opportunityTitle",
      ],
    }),
  ),
);
export const exportApplications = asyncHandler(async (req, res) => {
  const items = await Application.find(buildFilter(req.query))
    .sort("-createdAt")
    .limit(10000)
    .lean();
  sendExport(
    res,
    items.map((a) =>
      Object.fromEntries(
        Object.entries({
          Reference: a.reference,
          Date: a.createdAt.toISOString().slice(0, 10),
          Name: a.name,
          Email: a.email,
          Mobile: a.mobile,
          Opportunity: a.opportunityTitle,
          Category: a.opportunityCategory,
          Qualification: a.qualification,
          Branch: a.branch,
          "Graduation Year": a.graduationYear,
          Status: a.status,
          Info: a.info,
        }).map(([k, v]) => [k, safeCell(v)]),
      ),
    ),
    "applications",
    req.query.format,
  );
});
const find = async (id) =>
  (await Application.findById(id)) ||
  (() => {
    throw new ApiError(404, "Application not found.");
  })();
export const getApplication = asyncHandler(async (req, res) =>
  ok(res, { application: await find(req.params.id) }),
);
export const setStatus = asyncHandler(async (req, res) => {
  const a = await find(req.params.id),
    changed = a.status !== req.body.status;
  a.status = req.body.status;
  await a.save();
  bustDashboard();
  if (changed && NOTIFY_STATUSES.includes(a.status)) notifyStatus(a);
  logActivity(req, "status", "Application", a._id, { status: a.status });
  ok(res, { application: a }, "Status updated");
});
export const downloadResume = asyncHandler(async (req, res) => {
  const a = await find(req.params.id);
  logActivity(req, "download-resume", "Application", a._id);
  await sendPrivateFile(res, a.resume);
});
export const deleteApplication = asyncHandler(async (req, res) => {
  const a = await find(req.params.id);
  await deleteFile(a.resume);
  await a.deleteOne();
  bustDashboard();
  logActivity(req, "delete", "Application", a._id);
  ok(res, {}, "Application deleted");
});
