import mongoose from "mongoose";

// Every field type the form builder supports. The public form, the validator
// and the admin builder all read from this list.
export const FIELD_TYPES = [
  "text",
  "textarea",
  "number",
  "email",
  "tel",
  "date",
  "select", // dropdown
  "radio", // pick one
  "checkbox", // pick many
  "file", // image / PDF / document upload
];
export const OPTION_TYPES = ["select", "radio", "checkbox"];
export const FILE_ACCEPT = ["image", "pdf", "document"];

const fieldSchema = new mongoose.Schema(
  {
    key: { type: String, required: true }, // stable id: submissions are stored against it
    label: { type: String, required: true, trim: true, maxlength: 200 },
    type: { type: String, enum: FIELD_TYPES, required: true },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: "", maxlength: 120 },
    helpText: { type: String, default: "", maxlength: 300 },
    options: [String],
    accept: { type: String, enum: FILE_ACCEPT, default: "document" },
  },
  { _id: false },
);

const schema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: "", maxlength: 2000 },
    successMessage: { type: String, default: "", maxlength: 500 },
    fields: { type: [fieldSchema], default: [] },
    closesAt: Date,
    isActive: { type: Boolean, default: true }, // false = draft / switched off
  },
  { timestamps: true, toJSON: { virtuals: true, versionKey: false } },
);

schema.virtual("isOpen").get(function () {
  if (!this.closesAt) return true;
  const d = new Date(this.closesAt);
  d.setHours(23, 59, 59, 999);
  return d >= new Date();
});

export default mongoose.model("CustomForm", schema);
