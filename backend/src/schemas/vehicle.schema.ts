import { z } from "zod";

const currentYear = new Date().getFullYear();

export const createVehicleSchema = z.object({
  registrationNumber: z
    .string()
    .trim()
    .min(2, "Registration number is required")
    .max(30, "Registration number is too long")
    .transform((value) => value.toUpperCase()),

  make: z
    .string()
    .trim()
    .min(1, "Vehicle make is required")
    .max(60),

  model: z
    .string()
    .trim()
    .min(1, "Vehicle model is required")
    .max(60),

  year: z
    .number()
    .int()
    .min(1950)
    .max(currentYear + 1)
    .nullable()
    .optional(),

  color: z
    .string()
    .trim()
    .max(40)
    .nullable()
    .optional(),

  seats: z
    .number()
    .int()
    .min(1)
    .max(100)
    .default(5),

  // RESERVED and BOOKED are controlled by the booking workflow.
  status: z
    .enum(["AVAILABLE", "MAINTENANCE", "INACTIVE"])
    .default("AVAILABLE"),
});

export const updateVehicleSchema = createVehicleSchema;

export const vehicleIdSchema = z.object({
  id: z.string().min(1, "Vehicle ID is required"),
});

export type CreateVehicleInput = z.infer<
  typeof createVehicleSchema
>;

export type UpdateVehicleInput = z.infer<
  typeof updateVehicleSchema
>;
