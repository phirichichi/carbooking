// backend/src/api/controllers/vehicle.controller.ts
import type { NextFunction, Request, Response } from "express";
import {
  createVehicleSchema,
  updateVehicleSchema,
  vehicleIdSchema,
} from "../../schemas/vehicle.schema.js";
import { vehicleService } from "../../services/vehicle.service.js";

export const vehicleController = {
  async getAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const vehicles = await vehicleService.getVehicles();

      res.status(200).json({
        status: "success",
        data: { vehicles },
      });
    } catch (error) {
      next(error);
    }
  },

  async getOne(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = vehicleIdSchema.parse(req.params);
      const vehicle = await vehicleService.getVehicle(id);

      res.status(200).json({
        status: "success",
        data: { vehicle },
      });
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const input = createVehicleSchema.parse(req.body);
      const vehicle = await vehicleService.createVehicle(input);

      res.status(201).json({
        status: "success",
        message: "Vehicle created successfully",
        data: { vehicle },
      });
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = vehicleIdSchema.parse(req.params);
      const input = updateVehicleSchema.parse(req.body);
      const vehicle = await vehicleService.updateVehicle(id, input);

      res.status(200).json({
        status: "success",
        message: "Vehicle updated successfully",
        data: { vehicle },
      });
    } catch (error) {
      next(error);
    }
  },
};
