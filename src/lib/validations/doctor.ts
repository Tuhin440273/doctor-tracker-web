import { z } from "zod";
import { SPECIALIZATIONS } from "@/lib/constants";
import { emailSchema, phoneSchema, requiredText } from "./common";

export const doctorSchema = z.object({
  name: requiredText("Name", 100),
  specialization: z.enum(SPECIALIZATIONS, { error: "Select a specialization" }),
  hospital: requiredText("Hospital", 150),
  phone: phoneSchema,
  email: emailSchema,
});

export type DoctorFormValues = z.input<typeof doctorSchema>;
export type DoctorInput = z.output<typeof doctorSchema>;
