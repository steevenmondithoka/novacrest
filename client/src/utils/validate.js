export const MAX_FILE_MB = 5;
export const FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
// Custom forms can restrict a file field to images or PDFs only (field.accept).
const ACCEPT_TYPES = {
  image: ["image/jpeg", "image/png"],
  pdf: ["application/pdf"],
  document: FILE_TYPES,
};
const ACCEPT_MSG = {
  image: "Use a JPG or PNG image.",
  pdf: "Use a PDF file.",
  document: "Use a PDF, Word, JPG or PNG file.",
};
export function validate(fields, values) {
  const e = {};
  for (const f of fields) {
    const v = values[f.name];
    const empty =
      !v ||
      (typeof v === "string" && !v.trim()) ||
      (Array.isArray(v) && !v.length);
    if (empty) {
      if (f.required)
        e[f.name] =
          f.type === "select" || f.type === "radio" || f.type === "checkbox"
            ? `Please choose an option for "${f.label}".`
            : `${f.label} is required.`;
      continue;
    }
    if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
      e[f.name] = "Enter a valid email address.";
    if (
      f.type === "tel" &&
      !/^(\+91)?[6-9]\d{9}$/.test(
        v.replace(/\s|-/g, "").replace(/^(\+91)/, "+91"),
      )
    )
      e[f.name] = "Enter a valid 10-digit Indian mobile number.";
    if (f.type === "number" && !Number.isFinite(Number(v)))
      e[f.name] = "Enter a valid number.";
    if (f.type === "file") {
      const kind = f.accept || "document";
      if (!ACCEPT_TYPES[kind].includes(v.type)) e[f.name] = ACCEPT_MSG[kind];
      else if (v.size > MAX_FILE_MB * 1024 * 1024)
        e[f.name] = `File must be under ${MAX_FILE_MB} MB.`;
    }
  }
  return e;
}
