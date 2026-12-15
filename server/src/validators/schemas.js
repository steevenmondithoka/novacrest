import Joi from "joi";
import * as C from "../constants/index.js";

const mobile = Joi.string()
  .replace(/[\s-]/g, "")
  .pattern(/^(\+91)?[6-9]\d{9}$/)
  .required()
  .messages({
    "string.pattern.base": "Enter a valid 10-digit Indian mobile number",
  });
const text = (max, req) => {
  const s = Joi.string().trim().max(max);
  return req ? s.required() : s.allow("");
};
const url = Joi.string()
  .uri({ scheme: ["http", "https"] })
  .max(500)
  .allow("");
const hp = Joi.string().allow("").optional();

export const enquirySchema = Joi.object({
  name: text(100, true).min(2),
  mobile,
  email: Joi.string().trim().lowercase().email().required(),
  service: text(120, true),
  source: Joi.string().valid("architecture", "contact").default("architecture"),
  location: Joi.when("source", {
    is: "contact",
    then: text(150),
    otherwise: text(150, true),
  }),
  description: text(2000, true).min(10),
  hp,
});

export const applicationSchema = Joi.object({
  name: text(100, true).min(2),
  email: Joi.string().trim().lowercase().email().required(),
  mobile,
  qualification: text(100, true),
  branch: text(100, true),
  graduationYear: Joi.number().integer().min(1990).max(2100).required(),
  opportunityId: Joi.string().hex().length(24).required(),
  info: text(1500),
  hp,
});

export const loginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().max(200).required(),
});

export const passwordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string()
    .min(10)
    .max(100)
    .pattern(/[A-Za-z]/)
    .pattern(/\d/)
    .required()
    .messages({ "string.pattern.base": "Password needs letters and numbers" }),
});

export const statusSchema = (list) =>
  Joi.object({
    status: Joi.string()
      .valid(...list)
      .required(),
  });
export const prioritySchema = Joi.object({
  priority: Joi.string()
    .valid(...C.PRIORITIES)
    .required(),
});
export const remarkSchema = Joi.object({ text: text(1000, true) });

export const opportunitySchema = Joi.object({
  title: text(150, true),
  category: Joi.string()
    .valid(...C.OPP_CATEGORIES)
    .required(),
  description: text(5000, true),
  location: text(120),
  employmentType: Joi.string().valid(...C.EMPLOYMENT_TYPES),
  qualification: text(200),
  eligibility: text(1000),
  responsibilities: Joi.array().items(Joi.string().max(300)).max(30),
  requirements: Joi.array().items(Joi.string().max(300)).max(30),
  applicationDeadline: Joi.date().allow("", null),
  isActive: Joi.boolean(),
  publish: Joi.boolean(),
  publishedAt: Joi.date().allow("", null),
});

export const serviceSchema = Joi.object({
  title: text(150, true),
  category: text(100),
  shortDescription: text(400, true),
  fullDescription: text(5000),
  features: Joi.array().items(Joi.string().max(200)).max(20),
  isActive: Joi.boolean(),
  displayOrder: Joi.number().integer().min(0).max(999),
});

export const projectSchema = Joi.object({
  title: text(150, true),
  category: Joi.string()
    .valid(...C.PROJECT_CATEGORIES)
    .required(),
  description: text(3000, true),
  location: text(150),
  technologiesOrServices: Joi.array().items(Joi.string().max(100)).max(20),
  featured: Joi.boolean(),
  isPublished: Joi.boolean(),
  removeGallery: Joi.array().items(Joi.string()),
});

export const updateSchema = Joi.object({
  title: text(150, true),
  category: Joi.string()
    .valid(...C.UPDATE_CATEGORIES)
    .required(),
  description: text(3000),
  publishedAt: Joi.date().allow("", null),
  isPublished: Joi.boolean(),
});

export const siteSchema = Joi.object({
  hero: Joi.object({ title: text(200), subtitle: text(500) }),
  about: Joi.object({
    overview: text(2000),
    vision: text(500),
    mission: text(500),
    values: Joi.array().items(Joi.string().max(60)).max(12),
  }),
  whyChoose: Joi.array()
    .items(Joi.object({ title: text(100, true), description: text(300) }))
    .max(12),
  cta: Joi.object({ headline: text(200) }),
  contact: Joi.object({
    email: Joi.string().email().allow(""),
    phone: text(30),
    website: text(200),
    address: text(300),
  }),
  social: Joi.object({
    linkedin: url,
    instagram: url,
    facebook: url,
    youtube: url,
  }),
  footer: Joi.object({ text: text(300) }),
});

export const edtechSchema = Joi.object({
  orgCode: text(30),
  learningAppUrl: url,
  playStoreUrl: url,
  appStoreUrl: url,
  description: text(1000),
  featuredCourses: Joi.array()
    .items(Joi.object({ title: text(120, true), description: text(300) }))
    .max(12),
});
