
import { prisma } from "../config/database.js";
import type { EmployeeBookingListQuery } from "../schemas/employee.schema.js";

const ACTIVE_BOOKING_STATUSES = ["PENDING", "APPROVED"] as const;

const profileSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  accountStatus: true,
  isPermanentAdmin: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

const bookingInclude = {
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
      seats: true,
      status: true,
    },
  },
  passengers: {
    select: {
      id: true,
      name: true,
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
    },
  },
};

export const employeeRepository = {
  getProfile(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: profileSelect,
    });
  },

  getProfileWithPassword(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        passwordHash: true,
      },
    });
  },

  updateProfile(
    userId: string,
    data: {
      name: string;
      email: string;
      phone: string;
    },
  ) {
    return prisma.user.update({
      where: { id: userId },
      data,
      select: profileSelect,
    });
  },

  updatePassword(userId: string, passwordHash: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
      select: { id: true },
    });
  },

  getVehicles() {
    return prisma.vehicle.findMany({
      where: {
        status: {
          not: "INACTIVE",
        },
      },
      orderBy: [{ make: "asc" }, { model: "asc" }],
    });
  },

  async getBookings(userId: string, query: EmployeeBookingListQuery) {
    const where = {
      userId,
      ...(query.status ? { status: query.status } : {}),
    };

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: bookingInclude,
        orderBy: {
          createdAt: "desc",
        },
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

  getBooking(userId: string, bookingId: string) {
    return prisma.booking.findFirst({
      where: {
        id: bookingId,
        userId,
      },
      include: bookingInclude,
    });
  },

  async createBooking(
    userId: string,
    input: {
      vehicleId: string;
      destination: string;
      purpose: string;
      driverName: string;
      driverPhone: string;
      numberOfPassengers: number;
      passengerNames: string[];
      startAt: Date;
      endAt: Date;
    },
  ) {
    return prisma.$transaction(async (tx) => {
      const vehicle = await tx.vehicle.findUnique({
        where: { id: input.vehicleId },
      });

      if (!vehicle || vehicle.status !== "AVAILABLE") {
        return null;
      }

      // The driver occupies one seat as well.
      if (input.numberOfPassengers + 1 > vehicle.seats) {
        throw new Error("PASSENGER_CAPACITY_EXCEEDED");
      }

      // Atomic claim prevents two employees reserving the same vehicle.
      const reservation = await tx.vehicle.updateMany({
        where: {
          id: input.vehicleId,
          status: "AVAILABLE",
        },
        data: {
          status: "RESERVED",
        },
      });

      if (reservation.count !== 1) {
        return null;
      }

      return tx.booking.create({
        data: {
          userId,
          vehicleId: input.vehicleId,
          destination: input.destination,
          purpose: input.purpose,
          driverName: input.driverName,
          driverPhone: input.driverPhone,
          numberOfPassengers: input.numberOfPassengers,
          startAt: input.startAt,
          endAt: input.endAt,
          status: "PENDING",
          passengers: {
            create: input.passengerNames.map((name) => ({ name })),
          },
        },
        include: bookingInclude,
      });
    });
  },

  async cancelBooking(userId: string, bookingId: string) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findFirst({
        where: {
          id: bookingId,
          userId,
        },
        select: {
          id: true,
          vehicleId: true,
          status: true,
        },
      });

      if (!booking) {
        return null;
      }

      // Approved bookings must remain active until an administrator
      // records the vehicle's actual return.
      if (booking.status !== "PENDING") {
        throw new Error("BOOKING_CANNOT_BE_CANCELLED");
      }

      const cancelledBooking = await tx.booking.update({
        where: { id: bookingId },
        data: { status: "CANCELLED" },
        include: bookingInclude,
      });

      const otherActiveBooking = await tx.booking.findFirst({
        where: {
          id: { not: bookingId },
          vehicleId: booking.vehicleId,
          status: {
            in: [...ACTIVE_BOOKING_STATUSES],
          },
        },
        select: { id: true },
      });

      if (!otherActiveBooking) {
        await tx.vehicle.updateMany({
          where: {
            id: booking.vehicleId,
            status: "RESERVED",
          },
          data: {
            status: "AVAILABLE",
          },
        });
      }

      return cancelledBooking;
    });
  },

  async getDashboard(userId: string) {
    const activeBookingWhere = {
      userId,
      status: {
        in: [...ACTIVE_BOOKING_STATUSES],
      },
    };

    const [
      pendingRequests,
      approvedBookings,
      recentBookings,
    ] = await Promise.all([
      prisma.booking.count({
        where: {
          userId,
          status: "PENDING",
        },
      }),

      prisma.booking.count({
        where: {
          userId,
          status: "APPROVED",
        },
      }),

      prisma.booking.findMany({
        where: activeBookingWhere,
        include: bookingInclude,
        orderBy: {
          createdAt: "desc",
        },
        take: 5,
      }),
    ]);

    return {
      statistics: {
        activeRequests: pendingRequests + approvedBookings,
        pendingRequests,
        approvedBookings,
      },
      recentBookings,
    };
  },
};
