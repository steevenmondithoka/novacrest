import mongoose from "mongoose";
import { fileSchema } from "./fileSchema.js";

export const FORM_SUBMISSION_STATUSES = [
  "New",
  "Reviewed",
  "Contacted",
  "Closed",
];

// A snapshot of each answer is stored together with the label and type it had
// at submission time, so editing the form later never corrupts old responses.
const answerSchema = new mongoose.Schema(
  {
    key: String,
    label: String,
    type: String,
    value: mongoose.Schema.Types.Mixed, // string, or string[] for checkboxes
    file: fileSchema, // only for file fields
  },
  { _id: false },
);

// Private file details (storage path, provider) never leave the server.
const toJSON = (_doc, ret) => {
  delete ret.__v;
  for (const a of ret.answers || []) {
    if (a.file)
      a.file = {
        originalName: a.file.originalName,
        size: a.file.size,
        mimeType: a.file.mimeType,
      };
  }
  return ret;
};

const schema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true },
    form: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CustomForm",
      required: true,
    },
    formTitle: String,
    respondentName: { type: String, default: "" },
    respondentEmail: { type: String, default: "" },
    answers: [answerSchema],
    status: { type: String, enum: FORM_SUBMISSION_STATUSES, default: "New" },
  },
  { timestamps: true, toJSON: { transform: toJSON } },
);
schema.index({ form: 1, createdAt: -1 });
schema.index({ status: 1, createdAt: -1 });

export default mongoose.model("FormSubmission", schema);
