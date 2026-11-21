import { z } from "zod";

/*
 * Field rules mirrored from doctor-tracker-api `src/utils/validation.ts`.
 * The API re-validates everything; these exist for instant, inline feedback.
 */

const blankToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const requiredText = (label: string, max = 100) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);

export const emailSchema = z
  .string({ error: "Email is required" })
  .trim()
  .min(1, "Email is required")
  .toLowerCase()
  .max(254, "Email is too long")
  .pipe(z.email({ error: "Enter a valid email address" }));

export const optionalEmailSchema = z.preprocess(blankToUndefined, emailSchema.optional());

export const phoneSchema = z
  .string({ error: "Phone is required" })
  .trim()
  .min(1, "Phone is required")
  .regex(/^\+?[\d\s\-().]{7,20}$/, "Enter a valid phone number")
  .refine((value) => {
    const digits = value.replace(/\D/g, "").length;
    return digits >= 7 && digits <= 15;
  }, "Phone number must contain 7 to 15 digits");

export const objectIdSchema = (message: string) =>
  z.string({ error: message }).regex(/^[a-f\d]{24}$/i, message);

/** Numeric form inputs arrive as strings; blank means "not provided". */
export const optionalEnum = <T extends readonly [string, ...string[]]>(
  values: T,
  message: string,
) => z.preprocess(blankToUndefined, z.enum(values, { error: message }).optional());

export const ageSchema = z.preprocess(
  (value) => (value === "" || value === null || value === undefined ? undefined : Number(value)),
  z
    .number({ error: "Age is required" })
    .int("Age must be a whole number")
    .min(0, "Age cannot be negative")
    .max(130, "Age must be at most 130"),
);
