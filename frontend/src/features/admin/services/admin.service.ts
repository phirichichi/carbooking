// frontend/src/features/admin/services/admin.service.ts
import { api } from "../../../shared/services/api";

import type {
  CreateEmployeeData,
  Employee,
  EmployeeListParams,
  EmployeeListResponse,
  EmployeeResponse,
  UpdateEmployeeData,
} from "../../../shared/types/employee";

import type { Booking } from "../../../shared/types/booking";

interface ApiResponse<T> {
  status: string;
  data: T;
}

export interface BookingReportParams {
  vehicleId?: string;
  status?: "REJECTED" | "CANCELLED" | "COMPLETED";
  startDate?: string;
  endDate?: string;
}

export interface BookingReport {
  generatedAt: string;

  filters: {
    vehicleId: string | null;
    status: string | null;
    startDate: string | null;
    endDate: string | null;
  };

  summary: {
    totalRecords: number;
    completedTrips: number;
    rejectedBookings: number;
    cancelledBookings: number;
    totalDistanceKm: number;
  };

  vehicles: {
    vehicle: Booking["vehicle"];
    tripCount: number;
    totalDistanceKm: number;
  }[];

  bookings: Booking[];
}

export interface AdminDashboardStats {
  employees: number;
  activeEmployees: number;

  vehicles: number;
  availableVehicles: number;

  bookings: number;
  pendingBookingRequests: number;

  pendingEmployeeApprovals: number;
  pendingApprovals: number;
}

export const adminService = {
  async getEmployees(
    params: EmployeeListParams = {},
  ) {
    const response = await api.get<EmployeeListResponse>(
      "/admin/employees",
      { params },
    );

    return response.data;
  },

  async getDashboardStats(): Promise<AdminDashboardStats> {
    const response = await api.get<
      ApiResponse<AdminDashboardStats>
    >("/admin/dashboard");

    return response.data.data;
  },

  async getBookingReport(
    params: BookingReportParams = {},
  ): Promise<BookingReport> {
    const response = await api.get<
      ApiResponse<BookingReport>
    >("/admin/reports/bookings", {
      params,
    });

    return response.data.data;
  },

  async getEmployee(id: string): Promise<Employee> {
    const response = await api.get<EmployeeResponse>(
      `/admin/employees/${id}`,
    );

    return response.data.data;
  },

  async createEmployee(data: CreateEmployeeData): Promise<Employee> {
    const response = await api.post<EmployeeResponse>(
      "/admin/employees",
      data,
    );

    return response.data.data;
  },

  async updateEmployee(
    id: string,
    data: UpdateEmployeeData,
  ): Promise<Employee> {
    const response = await api.patch<EmployeeResponse>(
      `/admin/employees/${id}`,
      data,
    );

    return response.data.data;
  },

  async updateApproval(
    id: string,
    accountStatus: "APPROVED" | "REJECTED",
  ): Promise<Employee> {
    const response = await api.patch<EmployeeResponse>(
      `/admin/employees/${id}/status`,
      { accountStatus },
    );

    return response.data.data;
  },

  async updateActiveStatus(
    id: string,
    isActive: boolean,
  ): Promise<Employee> {
    const response = await api.patch<EmployeeResponse>(
      `/admin/employees/${id}/active`,
      { isActive },
    );

    return response.data.data;
  },
};
