
import { z } from "zod";

export const bookingStatusSchema = z.enum([
  "PENDING",
  "APPROVED",
  "REJECTED",
  "CANCELLED",
  "COMPLETED",
]);

const historyStatusSchema = z.enum([
  "REJECTED",
  "CANCELLED",
  "COMPLETED",
]);

const optionalCommentSchema = z
  .string()
  .trim()
  .max(500, "Comment must not exceed 500 characters")
  .optional();

const rejectionReasonSchema = z
  .string()
  .trim()
  .min(5, "Please provide a rejection reason of at least 5 characters")
  .max(500, "Rejection reason must not exceed 500 characters");

export const approvalDecisionSchema = z.discriminatedUnion("decision", [
  z.object({
    decision: z.literal("APPROVED"),
    startOdometerKm: z.coerce
      .number()
      .int("Starting odometer must be a whole number")
      .min(0, "Starting odometer cannot be negative"),
    comment: optionalCommentSchema,
  }),

  z.object({
    decision: z.literal("REJECTED"),
    comment: rejectionReasonSchema,
  }),
]);

const optionalOdometerSchema = z.preprocess(
  (value) => value === "" || value == null ? undefined : value,
  z.coerce
    .number()
    .int("Starting odometer must be a whole number")
    .min(0, "Starting odometer cannot be negative")
    .optional(),
);

export const bookingReturnSchema = z.object({
  startOdometerKm: optionalOdometerSchema,

  endOdometerKm: z.coerce
    .number()
    .int("Ending odometer must be a whole number")
    .min(0, "Ending odometer cannot be negative"),

  returnCondition: z.enum([
    "GOOD",
    "MINOR_ISSUES",
    "DAMAGED",
    "NEEDS_MAINTENANCE",
  ]),

  returnNotes: z
    .string()
    .trim()
    .max(1000, "Return notes must not exceed 1000 characters")
    .optional()
    .nullable(),
});

const commonBookingListQuerySchema = {
  vehicleId: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
};

const dateRangeSchema = {
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
};

export const bookingListQuerySchema = z.object({
  ...commonBookingListQuerySchema,
  status: z.enum(["PENDING", "APPROVED"]).optional(),
});

export const bookingHistoryQuerySchema = z
  .object({
    ...commonBookingListQuerySchema,
    ...dateRangeSchema,
    status: historyStatusSchema.optional(),
  })
  .superRefine((query, ctx) => {
    if (query.startDate && query.endDate && query.startDate > query.endDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date must be on or after the start date",
      });
    }
  });

export const bookingIdSchema = z.object({
  id: z.string().trim().min(1, "Booking ID is required"),
});

export type ApprovalDecisionInput = z.infer<
  typeof approvalDecisionSchema
>;

export type BookingReturnInput = z.infer<
  typeof bookingReturnSchema
>;

export type BookingListQuery = z.infer<
  typeof bookingListQuerySchema
>;

export type BookingHistoryQuery = z.infer<
  typeof bookingHistoryQuerySchema
>;
