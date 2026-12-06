import { z } from "zod";
import { budgets, utmKeys } from "./catalog";
export const slug = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const internationalPhone = z
  .string()
  .trim()
  .max(24)
  .regex(/^\+[1-9][0-9 ()-]+$/)
  .transform((value) => value.replace(/[ ()-]/g, ""))
  .pipe(z.string().regex(/^\+[1-9][0-9]{7,14}$/));
const clean = (value: string) =>
  value.replace(/[\u0000-\u001f\u007f]/g, "").trim();
export const enquirySchema = z.object({
  name: z.string().max(100).transform(clean).pipe(z.string().min(2)),
  phone: internationalPhone,
  email: z
    .union([z.string().trim().max(160).email(), z.literal("")])
    .optional(),
  location: slug,
  project: slug.optional(),
  budget: z
    .string()
    .refine(
      (value) =>
        value === "" || budgets.some((budget) => budget.value === value),
    )
    .optional(),
  consent: z.literal(true),
  analyticsConsent: z.boolean().default(false),
  website: z.literal("").optional(),
  intent: z
    .enum(["enquiry", "interest", "price", "site-visit"])
    .default("enquiry"),
  attribution: z
    .record(z.string(), z.string().max(160).transform(clean))
    .default({})
    .transform((value) =>
      Object.fromEntries(
        utmKeys.flatMap((key) => (value[key] ? [[key, value[key]]] : [])),
      ),
    ),
});
export const csvCell = (value: unknown) => {
  const string = String(value ?? "");
  return (
    '"' +
    (/^\s*[=+@-]|^[\t\r\n]/.test(string) ? "'" : "") +
    string.replace(/"/g, '""') +
    '"'
  );
};
