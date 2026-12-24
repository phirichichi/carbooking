// frontend/src/features/employee/components/VehicleCard.tsx
import { CarFront, Users, CalendarDays } from "lucide-react";
import type { EmployeeVehicle } from "../types/employee";

interface Props {
  vehicle: EmployeeVehicle;
  onRequest: (vehicle: EmployeeVehicle) => void;
}

const statusLabels: Record<EmployeeVehicle["status"], string> = {
  AVAILABLE: "Available",
  RESERVED: "Reserved - Awaiting approval",
  BOOKED: "Booked",
  MAINTENANCE: "Under maintenance",
  INACTIVE: "Inactive",
};

export default function VehicleCard({ vehicle, onRequest }: Props) {
  const isAvailable = vehicle.status === "AVAILABLE";

  return (
    <article className="employee-vehicle-card">
      <div className="employee-vehicle-icon">
        <CarFront size={34} />
      </div>

      <div className="employee-vehicle-content">
        <span className="employee-vehicle-registration">
          {vehicle.registrationNumber}
        </span>

        <h3>
          {vehicle.make} {vehicle.model}
        </h3>

        <div className="employee-vehicle-details">
          {vehicle.year && <span>{vehicle.year}</span>}
          {vehicle.color && <span>{vehicle.color}</span>}
          <span>
            <Users size={15} /> {vehicle.seats} seats
          </span>
        </div>

        <span
          className={`employee-available employee-status-${vehicle.status.toLowerCase()}`}
        >
          <span />
          {statusLabels[vehicle.status]}
        </span>

        <button
          type="button"
          className="employee-primary-button"
          onClick={() => onRequest(vehicle)}
          disabled={!isAvailable}
        >
          <CalendarDays size={17} />
          {isAvailable ? "Request Vehicle" : "Not Available"}
        </button>
      </div>
    </article>
  );
}
