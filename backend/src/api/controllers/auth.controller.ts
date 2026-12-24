//backend/src/api/controllers/auth.controller.ts

import type { NextFunction, Request, Response } from "express";

import {
  loginSchema,
  registerSchema,
} from "../../schemas/auth.schema.js";

import { authService } from "../../services/auth.service.js";

import type { AuthenticatedRequest } from "../middlewares/auth.middleware.js";

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const input = registerSchema.parse(req.body);
      const result = await authService.register(input);

      res.status(201).json({
        status: "success",
        message: result.message,
        data: {
          user: result.user,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const input = loginSchema.parse(req.body);
      const result = await authService.login(input);

      res.status(200).json({
        status: "success",
        message: "Login successful",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async me(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const user = await authService.getCurrentUser(req.userId!);

      res.status(200).json({
        status: "success",
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  },
};
