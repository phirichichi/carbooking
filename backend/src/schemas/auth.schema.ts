// backend/src/schemas/auth.schema.ts
import { z } from "zod";
import { DEPARTMENTS } from "./departments.js";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .transform((value) => value.toLowerCase()),

  // Keep login compatible with existing accounts.
  password: z
    .string()
    .min(1, "Password is required")
    .max(128, "Password is too long"),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Full name must contain at least 2 characters")
      .max(100, "Full name is too long"),

    email: z
      .string()
      .trim()
      .email("Enter a valid email address")
      .transform((value) => value.toLowerCase()),

    phone: z
      .string()
      .trim()
      .min(7, "Enter a valid phone number")
      .max(20, "Phone number is too long"),

    department: z.enum(DEPARTMENTS, "Select your department"),

    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .max(50, "Password must not exceed 50 characters"),

    confirmPassword: z
      .string()
      .min(1, "Please confirm your password")
      .max(50, "Password must not exceed 50 characters"),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    },
  );

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;