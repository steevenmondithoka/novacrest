import mongoose from "mongoose";
import { ENQUIRY_STATUSES, PRIORITIES } from "../constants/index.js";
import { fileSchema, stripPrivate } from "./fileSchema.js";
const schema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    mobile: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    service: { type: String, required: true, trim: true },
    location: { type: String, trim: true, default: "" },
    description: { type: String, required: true, maxlength: 2000 },
    source: {
      type: String,
      enum: ["architecture", "contact"],
      default: "architecture",
    },
    file: fileSchema,
    status: { type: String, enum: ENQUIRY_STATUSES, default: "New" },
    priority: { type: String, enum: PRIORITIES, default: "Medium" },
    remarks: [
      {
        text: String,
        by: String,
        at: { type: Date, default: Date.now },
        _id: false,
      },
    ],
  },
  { timestamps: true, toJSON: { transform: stripPrivate } },
);
schema.index({ status: 1, createdAt: -1 });
schema.index({ email: 1, createdAt: -1 });
schema.index({ createdAt: -1 });
export default mongoose.model("Enquiry", schema);
