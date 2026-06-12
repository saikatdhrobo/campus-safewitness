import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["STUDENT", "SECURITY_OFFICER", "PROCTOR"]).optional().default("STUDENT"),
  department: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const submitReportSchema = z.object({
  category: z.enum([
    "THEFT", "RAGGING", "HARASSMENT", "VANDALISM",
    "BURGLARY", "ASSAULT", "SUSPICIOUS_ACTIVITY", "OTHER",
  ]),
  description: z.string().min(10, "Description must be at least 10 characters").max(5000),
  location: z.string().min(1, "Location is required").max(500),
  attachmentUrls: z.array(z.string().url()).max(5).optional().default([]),
  isAnonymous: z.boolean().optional().default(true),
});

export const trackReportSchema = z.object({
  token: z.string().length(14, "Invalid token format").regex(
    /^[A-Z2-9]{2}-[A-Z2-9]{4}-[A-Z2-9]{4}$/,
    "Invalid token format"
  ),
});
