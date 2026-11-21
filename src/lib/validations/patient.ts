import { z } from "zod";
import { GENDERS } from "@/lib/constants";
import {
  ageSchema,
  objectIdSchema,
  optionalEmailSchema,
  optionalEnum,
  phoneSchema,
  requiredText,
} from "./common";

export const patientSchema = z.object({
  name: requiredText("Name", 100),
  age: ageSchema,
  gender: optionalEnum(GENDERS, "Select a valid gender"),
  phone: phoneSchema,
  email: optionalEmailSchema,
  condition: requiredText("Condition", 100),
  doctor: objectIdSchema("Select the assigned doctor"),
});

export type PatientFormValues = z.input<typeof patientSchema>;
export type PatientInput = z.output<typeof patientSchema>;
/** Body for POST /doctors/:id/patients (doctor comes from the URL). */
export type PatientForDoctorInput = Omit<PatientInput, "doctor">;
