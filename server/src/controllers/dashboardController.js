import Enquiry from "../models/Enquiry.js";
import Application from "../models/Application.js";
import Opportunity from "../models/Opportunity.js";
import { asyncHandler, ok } from "../utils/helpers.js";
import { PENDING_STATUSES } from "../constants/index.js";

const monthly = async (Model, since) => {
  const rows = await Model.aggregate([
    { $match: { createdAt: { $gte: since } } },
    {
      $group: {
        _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } },
        count: { $sum: 1 },
      },
    },
  ]);
  const map = new Map(rows.map((r) => [`${r._id.y}-${r._id.m}`, r.count])),
    out = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(since.getFullYear(), since.getMonth() + i, 1);
    out.push({
      month: d.toLocaleString("en", { month: "short", year: "2-digit" }),
      count: map.get(`${d.getFullYear()}-${d.getMonth() + 1}`) || 0,
    });
  }
  return out;
};

const build = async () => {
  const now = new Date(),
    today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const since = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  const activeFilter = {
    isActive: true,
    publishedAt: { $lte: now },
    $or: [
      { applicationDeadline: null },
      { applicationDeadline: { $exists: false } },
      { applicationDeadline: { $gte: today } },
    ],
  };
  const [
    totalEnq,
    newEnq,
    pendingEnq,
    doneEnq,
    totalApp,
    newApp,
    active,
    closed,
    enqMonthly,
    appMonthly,
    byOpp,
    recentEnq,
    recentApp,
  ] = await Promise.all([
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ status: "New" }),
    Enquiry.countDocuments({ status: { $in: PENDING_STATUSES } }),
    Enquiry.countDocuments({ status: "Completed" }),
    Application.countDocuments(),
    Application.countDocuments({ status: "Received" }),
    Opportunity.countDocuments(activeFilter),
    Opportunity.countDocuments({
      $or: [{ isActive: false }, { applicationDeadline: { $lt: today } }],
    }),
    monthly(Enquiry, since),
    monthly(Application, since),
    Application.aggregate([
      { $group: { _id: "$opportunityTitle", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 15 },
    ]),
    // "Recent" lists are part of this response so the Overview needs one request, not three
    Enquiry.find()
      .sort("-createdAt")
      .limit(4)
      .select("reference name service status createdAt")
      .lean(),
    Application.find()
      .sort("-createdAt")
      .limit(4)
      .select("reference name opportunityTitle status createdAt")
      .lean(),
  ]);
  return {
    stats: {
      totalEnquiries: totalEnq,
      newEnquiries: newEnq,
      pendingEnquiries: pendingEnq,
      completedEnquiries: doneEnq,
      totalApplications: totalApp,
      newApplications: newApp,
      activeOpportunities: active,
      closedOpportunities: closed,
    },
    monthlyEnquiries: enqMonthly,
    monthlyApplications: appMonthly,
    applicationsByOpportunity: byOpp.map((o) => ({
      opportunity: o._id,
      count: o.count,
    })),
    recentEnquiries: recentEnq,
    recentApplications: recentApp,
  };
};

// ---- short in-memory cache (single Node process) ----
// Counts are cached for TTL ms; controllers call bustDashboard() after any write
// that changes them, so admins never see stale numbers after their own actions.
const TTL = 30_000;
let cache = null,
  inflight = null,
  version = 0;
export const bustDashboard = () => {
  version++;
  cache = null;
};

export const dashboard = asyncHandler(async (_req, res) => {
  if (cache && Date.now() - cache.at < TTL) return ok(res, cache.data);
  if (!inflight) {
    const v = version; // a bust during the build must not be overwritten by stale data
    inflight = build()
      .then((data) => {
        if (v === version) cache = { at: Date.now(), data };
        return data;
      })
      .finally(() => {
        inflight = null;
      });
  }
  ok(res, await inflight);
});
