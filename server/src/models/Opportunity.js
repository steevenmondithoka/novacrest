import mongoose from "mongoose";
import { OPP_CATEGORIES, EMPLOYMENT_TYPES } from "../constants/index.js";
const schema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, required: true, unique: true },
    category: { type: String, enum: OPP_CATEGORIES, required: true },
    description: { type: String, required: true, maxlength: 5000 },
    location: { type: String, trim: true, default: "Not specified" },
    employmentType: {
      type: String,
      enum: EMPLOYMENT_TYPES,
      default: "Not applicable",
    },
    qualification: { type: String, default: "" },
    eligibility: { type: String, default: "" },
    responsibilities: [String],
    requirements: [String],
    applicationDeadline: Date,
    isActive: { type: Boolean, default: true },
    publishedAt: Date,
  },
  { timestamps: true, toJSON: { virtuals: true, versionKey: false } },
);
schema.virtual("isOpen").get(function () {
  if (!this.applicationDeadline) return true;
  const d = new Date(this.applicationDeadline);
  d.setHours(23, 59, 59, 999);
  return d >= new Date();
});
schema.index({ isActive: 1, publishedAt: -1 });
schema.index({ isActive: 1, applicationDeadline: 1 });
schema.index({ title: "text", description: "text" });
export default mongoose.model("Opportunity", schema);
