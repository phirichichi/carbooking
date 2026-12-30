// backend/src/services/auth.service.ts
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { userRepository } from "../repositories/user.repository.js";
import { ApiError } from "../utils/api-error.js";

import type {
  LoginInput,
  RegisterInput,
} from "../schemas/auth.schema.js";

function createToken(userId: string, role: string): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET is missing or too short");
  }

  return jwt.sign(
    { role },
    secret,
    {
      subject: userId,
      expiresIn: (process.env.JWT_EXPIRES_IN || "8h") as jwt.SignOptions["expiresIn"],
    },
  );
}

export const authService = {
  async register(input: RegisterInput) {
    const existingUser = await userRepository.findByEmail(input.email);

    if (existingUser) {
      throw new ApiError(409, "An account with this email already exists");
    }

    const passwordHash = await bcrypt.hash(input.password, 12);

    try {
      const user = await userRepository.createEmployee({
        name: input.name,
        email: input.email,
        phone: input.phone,
        department: input.department,
        passwordHash,
      });

      return {
        message:
          "Registration successful. Your account is awaiting administrator approval.",
        user,
      };
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
      ) {
        throw new ApiError(409, "An account with this email already exists");
      }

      throw error;
    }
  },

  async login(input: LoginInput) {
    const user = await userRepository.findByEmail(input.email);

    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }

    const passwordMatches = await bcrypt.compare(
      input.password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new ApiError(401, "Invalid email or password");
    }

    if (user.accountStatus !== "APPROVED") {
      throw new ApiError(
        403,
        user.accountStatus === "PENDING"
          ? "Your account is awaiting administrator approval"
          : "Your account is not approved",
      );
    }

    if (!user.isActive) {
      throw new ApiError(
        403,
        "Your account has been deactivated. Contact the administrator.",
      );
    }

    const token = createToken(user.id, user.role);

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        accountStatus: user.accountStatus,
        isPermanentAdmin: user.isPermanentAdmin,
      },
    };
  },

  async getCurrentUser(userId: string) {
    const user = await userRepository.findById(userId);

    if (
      !user ||
      user.accountStatus !== "APPROVED" ||
      !user.isActive
    ) {
      throw new ApiError(401, "Your session is no longer valid");
    }

    return user;
  },
};
