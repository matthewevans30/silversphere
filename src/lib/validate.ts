import { z } from "zod";

const email = z.string().email().toLowerCase().trim();
const optStr = z
  .string()
  .trim()
  .max(2000)
  .optional()
  .transform((v) => (v === "" ? undefined : v));

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email,
  phone: optStr,
  preferred_contact: optStr,
  reason: optStr,
  message: z.string().trim().min(1).max(5000),
  subscribe: z.boolean().optional().default(false),
  source: optStr,
});
export type ContactPayload = z.infer<typeof contactSchema>;

export const eventSignupSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email,
  phone: optStr,
  company: optStr,
  hopes: optStr,
  heardFrom: optStr,
  subscribe: z.boolean().optional().default(true),
  eventId: z.string().default("may-16-2026"),
  source: optStr,
});
export type EventSignupPayload = z.infer<typeof eventSignupSchema>;

export const handoutSchema = z.object({
  email,
  name: optStr,
  subscribe: z.boolean().optional().default(false),
  source: optStr,
});
export type HandoutPayload = z.infer<typeof handoutSchema>;

export const newsletterSchema = z.object({
  email,
  name: optStr,
  source: optStr,
});
export type NewsletterPayload = z.infer<typeof newsletterSchema>;
