// frontend/src/shared/types/booking.ts

export type BookingStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED"
  | "COMPLETED";

export type VehicleReturnCondition =
  | "GOOD"
  | "MINOR_ISSUES"
  | "DAMAGED"
  | "NEEDS_MAINTENANCE";

export interface BookingEmployee {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface BookingVehicle {
  id: string;
  registrationNumber: string;
  make: string;
  model: string;
  year?: number | null;
  color?: string | null;
  seats?: number;
  status?: string;
}

export interface BookingPassenger {
  id: string;
  name: string;
}

export interface BookingApproval {
  id: string;
  decision: "APPROVED" | "REJECTED";
  comment: string | null;
  createdAt: string;
  approver: {
    id: string;
    name: string;
    email: string;
  };
}

export interface BookingReturnUser {
  id: string;
  name: string;
}

export interface Booking {
  id: string;
  userId: string;
  vehicleId: string;
  destination: string;
  purpose: string;

  driverName: string;
  driverPhone: string;
  numberOfPassengers: number;

  startAt: string;
  endAt: string;

  status: BookingStatus;
  createdAt: string;
  updatedAt: string;

  // Odometer readings.
  startOdometerKm: number | null;
  endOdometerKm: number | null;
  distanceTravelledKm: number | null;

  // Vehicle return information.
  returnCondition: VehicleReturnCondition | null;
  returnNotes: string | null;
  returnedAt: string | null;
  returnedById: string | null;
  returnedBy: BookingReturnUser | null;

  user: BookingEmployee;
  vehicle: BookingVehicle;
  passengers: BookingPassenger[];

  // Includes the decision, rejection reason, and administrator identity.
  approvals: BookingApproval[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface BookingListResponse {
  bookings: Booking[];
  pagination: Pagination;
}

export interface BookingReturnInput {
  // Only required for older bookings without a saved starting reading.
  startOdometerKm?: number;
  endOdometerKm: number;
  returnCondition: VehicleReturnCondition;
  returnNotes?: string;
}

export interface BookingDecisionInput {
  // Required by the backend when decision is APPROVED.
  startOdometerKm?: number;

  // Required by the backend when decision is REJECTED.
  comment?: string;
}