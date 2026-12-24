// frontend/src/shared/types/vehicle.ts
export type VehicleStatus =
  | "AVAILABLE"
  | "RESERVED"
  | "BOOKED"
  | "MAINTENANCE"
  | "INACTIVE";

export interface Vehicle {
  id: string;
  registrationNumber: string;
  make: string;
  model: string;
  year: number | null;
  color: string | null;
  seats: number;
  status: VehicleStatus;
  createdAt: string;
  updatedAt: string;
}

export interface VehicleInput {
  registrationNumber: string;
  make: string;
  model: string;
  year: number | null;
  color: string | null;
  seats: number;
  status: VehicleStatus;
}
