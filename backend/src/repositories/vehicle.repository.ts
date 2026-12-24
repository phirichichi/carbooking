// backend/src/repositories/vehicle.repository.ts
import { prisma } from "../config/database.js";
import type {
  CreateVehicleInput,
  UpdateVehicleInput,
} from "../schemas/vehicle.schema.js";

export const vehicleRepository = {
  async getDashboardCounts() {
    const [totalVehicles, availableVehicles] = await Promise.all([
      prisma.vehicle.count(),

      prisma.vehicle.count({
        where: {
          status: "AVAILABLE",
        },
      }),
    ]);

    return {
      totalVehicles,
      availableVehicles,
    };
  },

  findAll() {
    return prisma.vehicle.findMany({
      orderBy: { createdAt: "desc" },
    });
  },

  findById(id: string) {
    return prisma.vehicle.findUnique({
      where: { id },
    });
  },

  create(data: CreateVehicleInput) {
    return prisma.vehicle.create({
      data,
    });
  },

  update(id: string, data: UpdateVehicleInput) {
    return prisma.vehicle.update({
      where: { id },
      data,
    });
  },
};
