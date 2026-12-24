// backend/src/schemas/employee.schema.ts
import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .min(7, "Enter a valid phone number")
  .max(25, "Phone number is too long");

export const employeeProfileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
  phone: phoneSchema,
});

export const employeePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8).max(100),
    confirmPassword: z.string().min(1),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "Your new password must be different",
    path: ["newPassword"],
  });

export const employeeBookingSchema = z
  .object({
    vehicleId: z.string().trim().min(1),
    destination: z.string().trim().min(2).max(200),
    purpose: z.string().trim().min(3).max(1000),
    driverName: z.string().trim().min(2).max(100),
    driverPhone: phoneSchema,
    numberOfPassengers: z.number().int().min(0).max(99),
    passengerNames: z
      .array(z.string().trim().min(2).max(100))
      .max(99),
    startAt: z.coerce.date(),
    endAt: z.coerce.date(),
  })
  .refine((data) => data.endAt > data.startAt, {
    message: "End date and time must be after the start date and time",
    path: ["endAt"],
  })
  .refine(
    (data) =>
      data.numberOfPassengers === data.passengerNames.length,
    {
      message: "Passenger count must match the passenger names provided",
      path: ["numberOfPassengers"],
    },
  );

export const employeeBookingListSchema = z.object({
  status: z
    .enum(["PENDING", "APPROVED", "REJECTED", "CANCELLED", "COMPLETED"])
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const employeeBookingIdSchema = z.object({
  id: z.string().trim().min(1, "Booking ID is required"),
});

export type EmployeeProfileUpdateInput = z.infer<
  typeof employeeProfileUpdateSchema
>;

export type EmployeePasswordInput = z.infer<
  typeof employeePasswordSchema
>;

export type EmployeeBookingInput = z.infer<
  typeof employeeBookingSchema
>;

export type EmployeeBookingListQuery = z.infer<
  typeof employeeBookingListSchema
>;