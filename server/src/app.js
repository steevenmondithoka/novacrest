import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import mongoSanitize from "express-mongo-sanitize";
import path from "path";
import mongoose from "mongoose";
import { apiLimiter } from "./middleware/limiters.js";
import { notFound, errorHandler } from "./middleware/error.js";
import { ApiError } from "./utils/helpers.js";
import authRoutes from "./routes/authRoutes.js";
import enquiryRoutes from "./routes/enquiryRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { opportunityRoutes, applicationRoutes } from "./routes/careerRoutes.js";
import {
  services,
  projects,
  updates,
  settingsRoutes,
} from "./routes/contentRoutes.js";
import { formRoutes, formSubmissionRoutes } from "./routes/formRoutes.js";
const app = express();
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
const allowed = (process.env.CLIENT_URL || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
app.use(
  cors({
    origin: (o, cb) =>
      !o || allowed.includes(o)
        ? cb(null, true)
        : cb(new ApiError(403, "Origin not allowed.")),
    credentials: true,
  }),
);
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(
  "/uploads/public",
  express.static(path.resolve("uploads/public"), {
    maxAge: "7d",
    index: false,
  }),
); // only the public folder is ever served
app.get("/api/health", (_req, res) =>
  res.json({
    success: true,
    message: "OK",
    data: {
      uptime: Math.round(process.uptime()),
      db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    },
  }),
);
app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/opportunities", opportunityRoutes);
app.use("/api/applications", applicationRoutes);
for (const [p, r] of [services, projects, updates]) app.use(`/api${p}`, r);
app.use("/api/settings", settingsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/forms", formRoutes);
app.use("/api/form-submissions", formSubmissionRoutes);
app.use(notFound);
app.use(errorHandler);
export default app;
