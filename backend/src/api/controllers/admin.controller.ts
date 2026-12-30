// backend/src/api/controllers/admin.controller.ts
import type { Request, Response, NextFunction } from "express";

import {
  createEmployeeSchema,
  employeeApprovalSchema,
  employeeIdSchema,
  employeeListSchema,
  employeeActiveSchema,
  updateEmployeeSchema,
} from "../../schemas/admin.schema.js";

import { adminService } from "../../services/admin.service.js";
import { bookingHistoryQuerySchema } from "../../schemas/booking.schema.js";

export const adminController = {
  async getEmployees(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const query = employeeListSchema.parse(req.query);

      const result = await adminService.getEmployees(query);

      res.status(200).json({
        status: "success",
        data: result.employees,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  },

  async getDashboardStats(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const stats = await adminService.getDashboardStats();

    res.status(200).json({
      status: "success",
      data: stats,
    });
  } catch (error) {
    next(error);
  }
},

  async getEmployee(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { id } = employeeIdSchema.parse(req.params);

      const employee = await adminService.getEmployee(id);

      res.status(200).json({
        status: "success",
        data: employee,
      });
    } catch (error) {
      next(error);
    }
  },

  async createEmployee(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const input = createEmployeeSchema.parse(req.body);

      const employee = await adminService.createEmployee(input);

      res.status(201).json({
        status: "success",
        message: "Employee account created successfully",
        data: employee,
      });
    } catch (error) {
      next(error);
    }
  },

  async updateEmployee(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { id } = employeeIdSchema.parse(req.params);
      const input = updateEmployeeSchema.parse(req.body);

      const employee = await adminService.updateEmployee(id, input);

      res.status(200).json({
        status: "success",
        message: "Employee details updated successfully",
        data: employee,
      });
    } catch (error) {
      next(error);
    }
  },

  async updateApproval(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { id } = employeeIdSchema.parse(req.params);

      const { accountStatus } = employeeApprovalSchema.parse(req.body);

      const employee = await adminService.updateApproval(
        id,
        accountStatus,
      );

      res.status(200).json({
        status: "success",
        message:
          accountStatus === "APPROVED"
            ? "Employee account approved successfully"
            : "Employee account rejected",
        data: employee,
      });
    } catch (error) {
      next(error);
    }
  },

  async getBookingReport(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const query = bookingHistoryQuerySchema.parse(req.query);
    const report = await adminService.getBookingReport(query);

    res.status(200).json({
      status: "success",
      data: report,
    });
  } catch (error) {
    next(error);
  }
},

  async updateActiveStatus(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { id } = employeeIdSchema.parse(req.params);
      const { isActive } = employeeActiveSchema.parse(req.body);

      const employee = await adminService.updateActiveStatus(
        id,
        isActive,
      );

      res.status(200).json({
        status: "success",
        message: isActive
          ? "Employee account reactivated successfully"
          : "Employee account deactivated successfully",
        data: employee,
      });
    } catch (error) {
      next(error);
    }
  },
};
