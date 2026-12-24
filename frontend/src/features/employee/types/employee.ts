
import type {
  Booking,
  BookingStatus,
} from "../../../shared/types/booking";
import type { Vehicle } from "../../../shared/types/vehicle";

export interface EmployeeProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string | null;
  role: "EMPLOYEE";
  accountStatus: "PENDING" | "APPROVED" | "REJECTED";
  isPermanentAdmin: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeDashboardData {
  statistics: {
    activeRequests: number;
    pendingRequests: number;
    approvedBookings: number;
  };
  recentBookings: EmployeeBooking[];
}

export interface EmployeeBookingInput {
  vehicleId: string;
  destination: string;
  purpose: string;
  driverName: string;
  driverPhone: string;
  numberOfPassengers: number;
  passengerNames: string[];
  startAt: string;
  endAt: string;
}

export interface EmployeeBooking extends Booking {
  driverName: string;
  driverPhone: string;
  numberOfPassengers: number;
  passengers: Array<{
    id: string;
    name: string;
  }>;
}

export interface EmployeeBookingList {
  bookings: EmployeeBooking[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface EmployeeVehicle extends Vehicle {
  seats: number;
}

export type EmployeeBookingFilter = BookingStatus | "ALL";
