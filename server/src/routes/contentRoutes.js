import { Router } from "express";
import { makeCrud } from "../controllers/contentController.js";
import { getSite, getEdtech } from "../controllers/settingsController.js";
import { protect, optionalAuth } from "../middleware/auth.js";
import { validate, parseLists } from "../middleware/validate.js";
import { makeUpload } from "../middleware/upload.js";
import {
  serviceSchema,
  projectSchema,
  updateSchema,
} from "../validators/schemas.js";
import Service from "../models/Service.js";
import Project from "../models/Project.js";
import Update from "../models/Update.js";
const img = makeUpload("image");
function mount(path, crud, schema, lists, uploader) {
  const r = Router();
  r.get("/", optionalAuth, crud.list);
  r.get("/:slug", optionalAuth, crud.get);
  r.post(
    "/",
    protect,
    uploader,
    parseLists(...lists),
    validate(schema),
    crud.create,
  );
  r.put(
    "/:id",
    protect,
    uploader,
    parseLists(...lists),
    validate(schema),
    crud.update,
  );
  r.delete("/:id", protect, crud.remove);
  return [path, r];
}
const now = () => new Date();
export const services = mount(
  "/services",
  makeCrud({
    Model: Service,
    name: "Service",
    publicFilter: () => ({ isActive: true }),
    sortable: ["displayOrder", "title", "createdAt"],
    defaultSort: "displayOrder",
    files: [{ field: "image" }],
  }),
  serviceSchema,
  ["features"],
  img.fields([{ name: "image", maxCount: 1 }]),
);
export const projects = mount(
  "/projects",
  makeCrud({
    Model: Project,
    name: "Project",
    publicFilter: () => ({ isPublished: true }),
    sortable: ["createdAt", "title", "featured"],
    defaultSort: "-createdAt",
    files: [{ field: "coverImage" }, { field: "gallery", multiple: true }],
    extraFilters: ["featured"],
  }),
  projectSchema,
  ["technologiesOrServices", "removeGallery"],
  img.fields([
    { name: "coverImage", maxCount: 1 },
    { name: "gallery", maxCount: 10 },
  ]),
);
export const updates = mount(
  "/updates",
  makeCrud({
    Model: Update,
    name: "Update",
    publicFilter: () => ({
      isPublished: true,
      $and: [
        { $or: [{ publishedAt: { $lte: now() } }, { publishedAt: null }] },
      ],
    }),
    sortable: ["publishedAt", "createdAt", "title"],
    defaultSort: "-publishedAt",
    files: [{ field: "image" }],
  }),
  updateSchema,
  [],
  img.fields([{ name: "image", maxCount: 1 }]),
);
export const settingsRoutes = Router();
settingsRoutes.get("/site", getSite);
settingsRoutes.get("/edtech", getEdtech);
