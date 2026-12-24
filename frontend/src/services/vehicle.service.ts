//frontend/src/services/vehicle.service.ts
import { api } from "../shared/services/api";
import type { Vehicle, VehicleInput } from "../shared/types/vehicle";

interface VehicleListResponse {
  status: string;
  data: {
    vehicles: Vehicle[];
  };
}

interface SingleVehicleResponse {
  status: string;
  message?: string;
  data: {
    vehicle: Vehicle;
  };
}

export const vehicleService = {
  async getAll(): Promise<Vehicle[]> {
    const response = await api.get<VehicleListResponse>("/vehicles");
    return response.data.data.vehicles;
  },

  async getById(id: string): Promise<Vehicle> {
    const response = await api.get<SingleVehicleResponse>(`/vehicles/${id}`);
    return response.data.data.vehicle;
  },

  async create(input: VehicleInput): Promise<Vehicle> {
    const response = await api.post<SingleVehicleResponse>("/vehicles", input);
    return response.data.data.vehicle;
  },

  async update(id: string, input: VehicleInput): Promise<Vehicle> {
    const response = await api.patch<SingleVehicleResponse>(
      `/vehicles/${id}`,
      input,
    );

    return response.data.data.vehicle;
  },
};
