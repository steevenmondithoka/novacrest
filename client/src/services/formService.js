import { api, unwrap } from "./api";

export const getForm = (slug) =>
  api
    .get(`/forms/${slug}`)
    .then(unwrap)
    .then((d) => d.form);

// Server field definition -> the shape DynamicForm already understands.
export const toFields = (form) =>
  form.fields.map((f) => ({
    name: f.key,
    label: f.label,
    type: f.type,
    required: f.required,
    options: f.options,
    accept: f.accept,
    placeholder: f.placeholder,
    helpText: f.helpText,
  }));

// Text answers travel as one JSON string; every uploaded file is appended under its field key.
export const submitCustomForm = (slug) => (_type, v) => {
  const fd = new FormData(),
    answers = {};
  for (const [k, val] of Object.entries(v)) {
    if (k === "hp") continue;
    if (val instanceof File) fd.append(k, val);
    else if (val !== undefined && val !== null && val !== "") answers[k] = val;
  }
  fd.append("answers", JSON.stringify(answers));
  if (v.hp) fd.append("hp", v.hp);
  return api.post(`/forms/${slug}/submit`, fd, { timeout: 60000 }).then(unwrap);
};

// Admin
export const saveForm = (id, body) =>
  id
    ? api.put(`/forms/${id}`, body).then(unwrap)
    : api.post("/forms", body).then(unwrap);
export const getSubmission = (id) =>
  api
    .get(`/form-submissions/${id}`)
    .then(unwrap)
    .then((d) => d.submission);
