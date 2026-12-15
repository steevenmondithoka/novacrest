import mongoose from "mongoose";
import { APPLICATION_STATUSES } from "../constants/index.js";
import { fileSchema, stripPrivate } from "./fileSchema.js";
const schema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true },
    opportunity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Opportunity",
      required: true,
    },
    opportunityTitle: String,
    opportunityCategory: String,
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    mobile: { type: String, required: true },
    qualification: { type: String, required: true, trim: true },
    branch: { type: String, required: true, trim: true },
    graduationYear: { type: Number, required: true },
    info: { type: String, default: "" },
    resume: fileSchema,
    status: { type: String, enum: APPLICATION_STATUSES, default: "Received" },
  },
  { timestamps: true, toJSON: { transform: stripPrivate } },
);
schema.index({ opportunity: 1, email: 1 }, { unique: true });
schema.index({ status: 1, createdAt: -1 });
schema.index({ createdAt: -1 });
schema.index({ opportunityTitle: 1 });
export default mongoose.model("Application", schema);
