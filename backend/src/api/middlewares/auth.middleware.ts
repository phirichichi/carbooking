// backend/src/api/middlewares/auth.middleware.ts
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

import { ApiError } from "../../utils/api-error.js";
import { authService } from "../../services/auth.service.js";

export interface AuthenticatedRequest extends Request {
  userId?: string;
  userRole?: string;
}

/**
 * Verifies the JWT and loads the authenticated user.
 * Also ensures the account is approved and active.
 */
export async function authenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      throw new ApiError(401, "Authentication required");
    }

    const token = authorization.slice(7);
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

    const payload = jwt.verify(token, secret);

    if (typeof payload === "string" || !payload.sub) {
      throw new ApiError(401, "Invalid authentication token");
    }

    const user = await authService.getCurrentUser(payload.sub);

    req.userId = user.id;
    req.userRole = user.role;

    next();
  } catch (error) {
    next(
      error instanceof ApiError
        ? error
        : new ApiError(
            401,
            "Invalid or expired authentication token",
          ),
    );
  }
}

/**
 * Restricts access to administrator accounts.
 */
export function requireAdmin(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  if (req.userRole !== "ADMIN") {
    return next(
      new ApiError(403, "Administrator access required"),
    );
  }

  next();
}

/**
 * Restricts access to employee accounts.
 */
export function requireEmployee(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  if (req.userRole !== "EMPLOYEE") {
    return next(
      new ApiError(403, "Employee access required"),
    );
  }

  next();
}
