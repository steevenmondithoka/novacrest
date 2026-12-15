import Enquiry from "../models/Enquiry.js";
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
import { notifyEnquiry } from "../services/emailService.js";
import { ENQUIRY_STATUSES } from "../constants/index.js";
import { bustDashboard } from "./dashboardController.js";
export const createEnquiry = asyncHandler(async (req, res) => {
  const b = req.body;
  if (b.hp)
    return created(
      res,
      { reference: "RECEIVED" },
      "Enquiry submitted successfully",
    ); // honeypot: bots get a fake success, nothing is saved
  if (
    await Enquiry.exists({
      email: b.email,
      description: b.description,
      createdAt: { $gte: new Date(Date.now() - 864e5) },
    })
  )
    throw new ApiError(409, "This enquiry has already been submitted.");
  const file = req.file
    ? await saveFile(req.file, { folder: "enquiries", isPrivate: true })
    : undefined;
  let enq;
  try {
    enq = await Enquiry.create({
      reference: reference("ENQ"),
      name: b.name,
      mobile: b.mobile,
      email: b.email,
      service: b.service,
      location: b.location,
      description: b.description,
      source: b.source,
      file,
    });
  } catch (e) {
    await deleteFile(file);
    throw e;
  }
  notifyEnquiry(enq);
  bustDashboard();
  created(res, { reference: enq.reference }, "Enquiry submitted successfully");
});
const buildFilter = (q) => {
  const f = { ...dateRange(q) };
  for (const k of ["status", "priority", "service", "source"])
    if (q[k]) f[k] = String(q[k]);
  if (q.search) {
    const r = new RegExp(escapeRegex(String(q.search).slice(0, 60)), "i");
    f.$or = ["name", "email", "mobile", "reference", "location", "service"].map(
      (k) => ({ [k]: r }),
    );
  }
  return f;
};
export const listEnquiries = asyncHandler(async (req, res) =>
  ok(
    res,
    await listQuery(Enquiry, {
      filter: buildFilter(req.query),
      query: req.query,
      sortable: ["createdAt", "name", "status", "priority", "service"],
    }),
  ),
);
export const exportEnquiries = asyncHandler(async (req, res) => {
  const items = await Enquiry.find(buildFilter(req.query))
    .sort("-createdAt")
    .limit(10000)
    .lean();
  sendExport(
    res,
    items.map((e) =>
      Object.fromEntries(
        Object.entries({
          Reference: e.reference,
          Date: e.createdAt.toISOString().slice(0, 10),
          Name: e.name,
          Mobile: e.mobile,
          Email: e.email,
          Service: e.service,
          Location: e.location,
          Status: e.status,
          Priority: e.priority,
          Description: e.description,
        }).map(([k, v]) => [k, safeCell(v)]),
      ),
    ),
    "enquiries",
    req.query.format,
  );
});
const find = async (id) =>
  (await Enquiry.findById(id)) ||
  (() => {
    throw new ApiError(404, "Enquiry not found.");
  })();
export const getEnquiry = asyncHandler(async (req, res) =>
  ok(res, { enquiry: await find(req.params.id) }),
);
export const setStatus = asyncHandler(async (req, res) => {
  const e = await find(req.params.id);
  e.status = req.body.status;
  await e.save();
  bustDashboard();
  logActivity(req, "status", "Enquiry", e._id, { status: e.status });
  ok(res, { enquiry: e }, "Status updated");
});
export const setPriority = asyncHandler(async (req, res) => {
  const e = await find(req.params.id);
  e.priority = req.body.priority;
  await e.save();
  logActivity(req, "priority", "Enquiry", e._id);
  ok(res, { enquiry: e }, "Priority updated");
});
export const addRemark = asyncHandler(async (req, res) => {
  const e = await find(req.params.id);
  e.remarks.push({ text: req.body.text, by: req.admin.name });
  await e.save();
  logActivity(req, "remark", "Enquiry", e._id);
  ok(res, { enquiry: e }, "Remark added");
});
export const downloadDocument = asyncHandler(async (req, res) => {
  const e = await find(req.params.id);
  if (!e.file) throw new ApiError(404, "No document attached.");
  logActivity(req, "download", "Enquiry", e._id);
  await sendPrivateFile(res, e.file);
});
export const deleteEnquiry = asyncHandler(async (req, res) => {
  const e = await find(req.params.id);
  await deleteFile(e.file);
  await e.deleteOne();
  bustDashboard();
  logActivity(req, "delete", "Enquiry", e._id, { reference: e.reference });
  ok(res, {}, "Enquiry deleted");
});
export { ENQUIRY_STATUSES };
