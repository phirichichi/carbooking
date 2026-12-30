// backend/src/schemas/admin.schema.ts
import { z } from "zod";
import { DEPARTMENTS } from "./departments.js";

export const employeeListSchema = z.object({
  search: z.string().trim().max(100).optional(),

  accountStatus: z
    .enum(["PENDING", "APPROVED", "REJECTED"])
    .optional(),

  isActive: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const updateEmployeeSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters")
      .max(100, "Name is too long")
      .optional(),

    email: z
      .string()
      .trim()
      .email("Enter a valid email address")
      .transform((value) => value.toLowerCase())
      .optional(),

    phone: z
      .string()
      .trim()
      .min(7, "Enter a valid phone number")
      .max(20, "Phone number is too long")
      .optional(),

    department: z.enum(DEPARTMENTS).optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.email !== undefined ||
      data.phone !== undefined ||
      data.department !== undefined,
    {
      message: "At least one employee field must be provided",
    },
  );

export const createEmployeeSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  phone: z.string().trim().min(7).max(20),
  department: z.enum(DEPARTMENTS),
  password: z.string().min(8).max(50),
});

export const employeeApprovalSchema = z.object({
  accountStatus: z.enum(["APPROVED", "REJECTED"]),
});

export const employeeActiveSchema = z.object({
  isActive: z.boolean(),
});

export const employeeIdSchema = z.object({
  id: z.string().min(1, "Employee ID is required"),
});

export type EmployeeListInput = z.infer<typeof employeeListSchema>;
export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;