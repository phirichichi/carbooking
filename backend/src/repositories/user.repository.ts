// backend/src/repositories/user.repository.ts
import { prisma } from "../config/database.js";

export interface CreateEmployeeData {
  name: string;
  email: string;
  phone: string;
  department: string;
  passwordHash: string;
}

export interface EmployeeListQuery {
  search?: string;
  accountStatus?: "PENDING" | "APPROVED" | "REJECTED";
  isActive?: boolean;
  page: number;
  limit: number;
}

export interface UpdateEmployeeData {
  name?: string;
  email?: string;
  phone?: string;
  department?: string;
}

const employeeSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  department: true,
  role: true,
  accountStatus: true,
  isPermanentAdmin: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

export const userRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  },

  findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        department: true,
        role: true,
        accountStatus: true,
        isPermanentAdmin: true,
        isActive: true,
        createdAt: true,
      },
    });
  },

  createEmployee(
    data: CreateEmployeeData,
    accountStatus: "PENDING" | "APPROVED" = "PENDING",
  ) {
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        department: data.department,
        passwordHash: data.passwordHash,
        role: "EMPLOYEE",
        accountStatus,
        isPermanentAdmin: false,
      },
      select: employeeSelect,
    });
  },

  async getDashboardCounts() {
    const [
      totalEmployees,
      activeEmployees,
      pendingEmployeeApprovals,
    ] = await Promise.all([
      prisma.user.count({
        where: {
          role: "EMPLOYEE",
        },
      }),

      prisma.user.count({
        where: {
          role: "EMPLOYEE",
          isActive: true,
          accountStatus: "APPROVED",
        },
      }),

      prisma.user.count({
        where: {
          role: "EMPLOYEE",
          accountStatus: "PENDING",
        },
      }),
    ]);

    return {
      totalEmployees,
      activeEmployees,
      pendingEmployeeApprovals,
    };
  },

  async findEmployees(query: EmployeeListQuery) {
    const where = {
      role: "EMPLOYEE" as const,

      ...(query.accountStatus
        ? { accountStatus: query.accountStatus }
        : {}),

      ...(query.isActive !== undefined
        ? { isActive: query.isActive }
        : {}),

      ...(query.search
        ? {
            OR: [
              {
                name: {
                  contains: query.search,
                },
              },
              {
                email: {
                  contains: query.search,
                },
              },
              {
                phone: {
                  contains: query.search,
                },
              },
            ],
          }
        : {}),
    };

    const skip = (query.page - 1) * query.limit;

    const [employees, total] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        select: employeeSelect,
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: query.limit,
      }),

      prisma.user.count({ where }),
    ]);

    return {
      employees,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  },

  findEmployeeById(id: string) {
    return prisma.user.findFirst({
      where: {
        id,
        role: "EMPLOYEE",
      },
      select: employeeSelect,
    });
  },

  updateEmployee(id: string, data: UpdateEmployeeData) {
    return prisma.user.update({
      where: { id },
      data,
      select: employeeSelect,
    });
  },

  updateEmployeeApproval(
    id: string,
    accountStatus: "APPROVED" | "REJECTED",
  ) {
    return prisma.user.update({
      where: { id },
      data: { accountStatus },
      select: employeeSelect,
    });
  },

  updateEmployeeActiveStatus(id: string, isActive: boolean) {
    return prisma.user.update({
      where: { id },
      data: { isActive },
      select: employeeSelect,
    });
  },
};
