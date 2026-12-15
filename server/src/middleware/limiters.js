import rateLimit from "express-rate-limit";
const make = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });
export const apiLimiter = make(
  15 * 60 * 1000,
  300,
  "Too many requests. Please try again later.",
);
export const authLimiter = make(
  15 * 60 * 1000,
  30,
  "Too many login attempts. Please try again in 15 minutes.",
);
export const formLimiter = make(
  60 * 60 * 1000,
  8,
  "Too many submissions from this network. Please try again later.",
);
