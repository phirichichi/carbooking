//frontend/src/features/admin/components/VehicleTable.tsx
import { Pencil, Eye } from "lucide-react";
import type { Vehicle } from "../../../shared/types/vehicle";

interface VehicleTableProps {
  vehicles: Vehicle[];
  onEdit: (vehicle: Vehicle) => void;
  onView: (vehicle: Vehicle) => void;
}

export default function VehicleTable({
  vehicles,
  onEdit,
  onView,
}: VehicleTableProps) {
  if (vehicles.length === 0) {
    return (
      <div className="empty-state">
        <h3>No vehicles found</h3>
        <p>Add a vehicle to begin managing your company fleet.</p>
      </div>
    );
  }

  return (
    <div className="data-table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Registration</th>
            <th>Vehicle</th>
            <th>Year</th>
            <th>Seats</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {vehicles.map((vehicle) => (
            <tr key={vehicle.id}>
              <td>
                <strong>{vehicle.registrationNumber}</strong>
              </td>

              <td>
                {vehicle.make} {vehicle.model}
              </td>

              <td>{vehicle.year ?? "—"}</td>
              <td>{vehicle.seats}</td>

              <td>
                <span className={`status-badge status-${vehicle.status.toLowerCase()}`}>
                  {vehicle.status.replace("_", " ")}
                </span>
              </td>

              <td>
                <div className="table-actions">
                  <button
                    type="button"
                    className="icon-button"
                    title="View vehicle"
                    onClick={() => onView(vehicle)}
                  >
                    <Eye size={17} />
                  </button>

                  <button
                    type="button"
                    className="icon-button"
                    title="Edit vehicle"
                    onClick={() => onEdit(vehicle)}
                  >
                    <Pencil size={17} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
