import { z } from "zod";

export const patientSchema = z.object({
  fullName: z
    .string()
    .min(3, "Full name is required"),

  age: z
    .string()
    .min(1, "Age is required"),

  phone: z
    .string()
    .min(10, "Valid phone required"),

  email: z
    .string()
    .email("Valid email required")
    .optional()
    .or(z.literal("")),
});

export const medicalSchema = z.object({
  issue: z
    .string()
    .min(5, "Issue description required"),

  investigation: z
    .string()
    .optional(),
});