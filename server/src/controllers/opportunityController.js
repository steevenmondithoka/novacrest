import Opportunity from "../models/Opportunity.js";
import Application from "../models/Application.js";
import { bustDashboard } from "./dashboardController.js";
import {
  ApiError,
  asyncHandler,
  ok,
  created,
  uniqueSlug,
  escapeRegex,
  listQuery,
  logActivity,
} from "../utils/helpers.js";
const publicFilter = () => ({
  isActive: true,
  publishedAt: { $lte: new Date() },
});
const publishing = (b) => {
  if ("publishedAt" in b && b.publishedAt) return b.publishedAt;
  if (b.publish === true) return new Date();
  if (b.publish === false) return null;
};
export const listOpportunities = asyncHandler(async (req, res) => {
  const q = req.query,
    filter = req.admin && q.all === "true" ? {} : publicFilter();
  if (q.category) filter.category = String(q.category);
  if (q.location)
    filter.location = new RegExp(`^${escapeRegex(String(q.location))}$`, "i");
  if (q.search) {
    const r = new RegExp(escapeRegex(String(q.search).slice(0, 60)), "i");
    filter.$or = [{ title: r }, { description: r }, { location: r }];
  }
  ok(
    res,
    await listQuery(Opportunity, {
      filter,
      query: q,
      sortable: ["publishedAt", "createdAt", "applicationDeadline", "title"],
      defaultSort: "-publishedAt",
    }),
  );
});
export const getOpportunity = asyncHandler(async (req, res) => {
  const o = await Opportunity.findOne({
    slug: req.params.slug,
    ...(req.admin ? {} : publicFilter()),
  });
  if (!o) throw new ApiError(404, "Opportunity not found.");
  ok(res, { opportunity: o });
});
export const createOpportunity = asyncHandler(async (req, res) => {
  const { publish, publishedAt, ...b } = req.body;
  const o = await Opportunity.create({
    ...b,
    applicationDeadline: b.applicationDeadline || undefined,
    slug: await uniqueSlug(Opportunity, b.title),
    publishedAt: publishing({ publish, publishedAt }),
  });
  bustDashboard();
  logActivity(req, "create", "Opportunity", o._id);
  created(res, { opportunity: o }, "Opportunity created");
});
export const updateOpportunity = asyncHandler(async (req, res) => {
  const o = await Opportunity.findById(req.params.id);
  if (!o) throw new ApiError(404, "Opportunity not found.");
  const { publish, publishedAt, ...b } = req.body;
  Object.assign(o, b, {
    applicationDeadline: b.applicationDeadline || undefined,
  });
  const p = publishing({ publish, publishedAt });
  if (p !== undefined) o.publishedAt = p;
  if (b.title && b.title !== o.title)
    o.slug = await uniqueSlug(Opportunity, b.title, o._id);
  await o.save();
  bustDashboard();
  logActivity(req, "update", "Opportunity", o._id);
  ok(res, { opportunity: o }, "Opportunity updated");
});
export const deleteOpportunity = asyncHandler(async (req, res) => {
  const o = await Opportunity.findById(req.params.id);
  if (!o) throw new ApiError(404, "Opportunity not found.");
  if (await Application.exists({ opportunity: o._id }))
    throw new ApiError(
      409,
      "This opportunity has applications. Deactivate it instead of deleting.",
    );
  await o.deleteOne();
  bustDashboard();
  logActivity(req, "delete", "Opportunity", o._id);
  ok(res, {}, "Opportunity deleted");
});
