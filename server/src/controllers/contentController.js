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
import { saveFile, deleteFile } from "../services/fileService.js";
// Generic CRUD for Services, Projects and Updates. Public visitors only see what publicFilter() allows.
// An empty publish date must never be saved as null, otherwise the item can never match the "published by now" filter.
const dropEmptyDate = (body) => {
  if ("publishedAt" in body && !body.publishedAt) delete body.publishedAt;
  return body;
};
export function makeCrud({
  Model,
  name,
  publicFilter,
  sortable,
  defaultSort,
  files = [],
  searchFields = ["title"],
  extraFilters = [],
}) {
  const upload = async (req, doc, body) => {
    for (const { field, multiple } of files) {
      const uploaded = req.files?.[field];
      if (!uploaded?.length) continue;
      const metas = await Promise.all(
        uploaded.map((f) => saveFile(f, { folder: name, isPrivate: false })),
      );
      if (multiple) body[field] = [...(doc?.[field] || []), ...metas];
      else {
        await deleteFile(doc?.[field]);
        body[field] = metas[0];
      }
    }
  };
  return {
    list: asyncHandler(async (req, res) => {
      const q = req.query,
        filter = req.admin && q.all === "true" ? {} : publicFilter();
      if (q.category) filter.category = String(q.category);
      for (const k of extraFilters) if (q[k] === "true") filter[k] = true;
      if (q.search) {
        const r = new RegExp(escapeRegex(String(q.search).slice(0, 60)), "i");
        filter.$or = searchFields.map((k) => ({ [k]: r }));
      }
      ok(
        res,
        await listQuery(Model, { filter, query: q, sortable, defaultSort }),
      );
    }),
    get: asyncHandler(async (req, res) => {
      const d = await Model.findOne({
        slug: req.params.slug,
        ...(req.admin ? {} : publicFilter()),
      });
      if (!d) throw new ApiError(404, `${name} not found.`);
      ok(res, { item: d });
    }),
    create: asyncHandler(async (req, res) => {
      const body = dropEmptyDate({ ...req.body });
      delete body.removeGallery;
      await upload(req, null, body);
      const d = await Model.create({
        ...body,
        slug: await uniqueSlug(Model, body.title),
      });
      logActivity(req, "create", name, d._id);
      created(res, { item: d }, `${name} created`);
    }),
    update: asyncHandler(async (req, res) => {
      const d = await Model.findById(req.params.id);
      if (!d) throw new ApiError(404, `${name} not found.`);
      const body = dropEmptyDate({ ...req.body }),
        remove = body.removeGallery || [];
      delete body.removeGallery;
      if (remove.length && d.gallery) {
        await Promise.all(
          d.gallery.filter((g) => remove.includes(g.publicId)).map(deleteFile),
        );
        d.gallery = d.gallery.filter((g) => !remove.includes(g.publicId));
      }
      await upload(req, d, body);
      if (body.title && body.title !== d.title)
        d.slug = await uniqueSlug(Model, body.title, d._id);
      Object.assign(d, body);
      await d.save();
      logActivity(req, "update", name, d._id);
      ok(res, { item: d }, `${name} updated`);
    }),
    remove: asyncHandler(async (req, res) => {
      const d = await Model.findById(req.params.id);
      if (!d) throw new ApiError(404, `${name} not found.`);
      await Promise.all(
        [d.image, d.coverImage, ...(d.gallery || [])].map(deleteFile),
      );
      await d.deleteOne();
      logActivity(req, "delete", name, d._id);
      ok(res, {}, `${name} deleted`);
    }),
  };
}
