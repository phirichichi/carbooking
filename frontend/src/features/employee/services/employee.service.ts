// frontend/src/features/employee/services/employee.service.ts
import { api } from "../../../shared/services/api";

import type {
  EmployeeBooking,
  EmployeeBookingInput,
  EmployeeBookingList,
  EmployeeDashboardData,
  EmployeeProfile,
  EmployeeVehicle,
} from "../types/employee";

interface ApiResponse<T> {
  status: string;
  message?: string;
  data: T;
}

const EMPLOYEE_API = "/employees";

export const employeeService = {
  async getDashboard(): Promise<EmployeeDashboardData> {
    const response = await api.get<ApiResponse<EmployeeDashboardData>>(
      `${EMPLOYEE_API}/dashboard`,
    );

    return response.data.data;
  },

  async getProfile(): Promise<EmployeeProfile> {
    const response = await api.get<
      ApiResponse<{ profile: EmployeeProfile }>
    >(`${EMPLOYEE_API}/profile`);

    return response.data.data.profile;
  },

  async updateProfile(input: {
    name: string;
    email: string;
    phone: string;
  }): Promise<EmployeeProfile> {
    const response = await api.patch<
      ApiResponse<{ profile: EmployeeProfile }>
    >(`${EMPLOYEE_API}/profile`, input);

    return response.data.data.profile;
  },

  async changePassword(input: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<void> {
    await api.patch(`${EMPLOYEE_API}/profile/password`, input);
  },

  async getVehicles(): Promise<EmployeeVehicle[]> {
    const response = await api.get<
      ApiResponse<{ vehicles: EmployeeVehicle[] }>
    >(`${EMPLOYEE_API}/vehicles`);

    return response.data.data.vehicles;
  },

  async getBookings(params: {
    page?: number;
    limit?: number;
    status?: string;
  } = {}): Promise<EmployeeBookingList> {
    const response = await api.get<ApiResponse<EmployeeBookingList>>(
      `${EMPLOYEE_API}/bookings`,
      { params },
    );

    return response.data.data;
  },

  async createBooking(input: EmployeeBookingInput): Promise<EmployeeBooking> {
    const response = await api.post<
      ApiResponse<{ booking: EmployeeBooking }>
    >(`${EMPLOYEE_API}/bookings`, input);

    return response.data.data.booking;
  },

  async cancelBooking(id: string): Promise<EmployeeBooking> {
    const response = await api.patch<
      ApiResponse<{ booking: EmployeeBooking }>
    >(`${EMPLOYEE_API}/bookings/${id}/cancel`);

    return response.data.data.booking;
  },
};
