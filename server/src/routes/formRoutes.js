import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as c from "../controllers/formController.js";
import { protect, optionalAuth, restrictTo } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { makeUpload } from "../middleware/upload.js";
import { customFormSchema } from "../validators/formSchemas.js";
import { statusSchema } from "../validators/schemas.js";
import { FORM_SUBMISSION_STATUSES } from "../models/FormSubmission.js";
import { ROLES } from "../constants/index.js";

// Students in one college usually share a single Wi-Fi / IP, so the global
// 8-per-hour formLimiter would lock a whole class out. This one is more generous.
const studentFormLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many submissions from this network. Please try again later.",
  },
});

export const formRoutes = Router();
formRoutes.get("/", protect, c.listForms);
formRoutes.get("/:slug", optionalAuth, c.getForm);
formRoutes.post(
  "/:slug/submit",
  studentFormLimiter,
  makeUpload("document").any(), // file fields are named after each field's key
  c.submitForm,
);
formRoutes.post("/", protect, validate(customFormSchema), c.createForm);
formRoutes.put("/:id", protect, validate(customFormSchema), c.updateForm);
formRoutes.delete("/:id", protect, c.deleteForm);

export const formSubmissionRoutes = Router();
formSubmissionRoutes.use(protect);
formSubmissionRoutes.get("/export", c.exportSubmissions);
formSubmissionRoutes.get("/", c.listSubmissions);
formSubmissionRoutes.get("/:id", c.getSubmission);
formSubmissionRoutes.get("/:id/files/:key", c.downloadSubmissionFile);
formSubmissionRoutes.patch(
  "/:id/status",
  validate(statusSchema(FORM_SUBMISSION_STATUSES)),
  c.setSubmissionStatus,
);
formSubmissionRoutes.delete(
  "/:id",
  restrictTo(ROLES.SUPER_ADMIN),
  c.deleteSubmission,
);
