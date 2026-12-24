// backend/src/repositories/booking.repository.ts
import { prisma } from "../config/database.js";
import type { Prisma } from "../generated/prisma/client.js";
import type {
  BookingHistoryQuery,
  BookingListQuery,
} from "../schemas/booking.schema.js";

export const bookingDetails = {
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  },

  vehicle: {
    select: {
      id: true,
      registrationNumber: true,
      make: true,
      model: true,
      year: true,
      color: true,
      status: true,
    },
  },

  passengers: {
    orderBy: {
      createdAt: "asc" as const,
    },
  },

  approvals: {
    include: {
      approver: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc" as const,
    },
  },

  returnedBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
};

function buildHistoryWhere(
  query: BookingHistoryQuery,
): Prisma.BookingWhereInput {
  const statuses = query.status
    ? [query.status]
    : ["REJECTED", "CANCELLED", "COMPLETED"] as const;

  const where: Prisma.BookingWhereInput = {
    status: { in: [...statuses] },
    ...(query.vehicleId ? { vehicleId: query.vehicleId } : {}),
  };

  if (query.startDate || query.endDate) {
    const dateRange: Prisma.DateTimeFilter = {
      ...(query.startDate ? { gte: query.startDate } : {}),
      ...(query.endDate ? { lte: query.endDate } : {}),
    };

    where.OR = [
      {
        status: "COMPLETED",
        returnedAt: dateRange,
      },
      {
        status: { in: ["REJECTED", "CANCELLED"] },
        createdAt: dateRange,
      },
    ];
  }

  return where;
}

export const bookingRepository = {
  async getDashboardCounts() {
    const [
      totalBookings,
      pendingBookingRequests,
      activeBookings,
      completedBookings,
    ] = await Promise.all([
      prisma.booking.count(),

      prisma.booking.count({
        where: { status: "PENDING" },
      }),

      prisma.booking.count({
        where: { status: "APPROVED" },
      }),

      prisma.booking.count({
        where: { status: "COMPLETED" },
      }),
    ]);

    return {
      totalBookings,
      pendingBookingRequests,
      activeBookings,
      completedBookings,
    };
  },

  /**
   * Active admin bookings include pending requests and
   * approved trips that have not yet been returned.
   */
  async findRequests(query: BookingListQuery) {
    const where: Prisma.BookingWhereInput = {
      status: query.status ?? {
        in: ["PENDING", "APPROVED"],
      },
      ...(query.vehicleId ? { vehicleId: query.vehicleId } : {}),
    };

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: bookingDetails,
        orderBy: [
          { status: "asc" },
          { createdAt: "desc" },
        ],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),

      prisma.booking.count({ where }),
    ]);

    return {
      bookings,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  },

  /**
   * Rejected, cancelled and completed bookings.
   * Rejection approval records include the reason and
   * the administrator who made the decision.
   */
  async findHistory(query: BookingHistoryQuery) {
    const where = buildHistoryWhere(query);

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: bookingDetails,
        orderBy: [
          { returnedAt: "desc" },
          { createdAt: "desc" },
          { startAt: "desc" },
        ],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),

      prisma.booking.count({ where }),
    ]);

    return {
      bookings,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  },

  async findHistoryReport(query: BookingHistoryQuery) {
    const where = buildHistoryWhere(query);

    return prisma.booking.findMany({
      where,
      include: bookingDetails,
      orderBy: [
        { returnedAt: "desc" },
        { createdAt: "desc" },
        { startAt: "desc" },
      ],
    });
  },

  findById(id: string) {
    return prisma.booking.findUnique({
      where: { id },
      include: bookingDetails,
    });
  },
};
