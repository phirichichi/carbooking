// frontend/src/features/employee/pages/RequestVehiclePage.tsx
import { useEffect, useState } from "react";
import { CarFront, Search } from "lucide-react";

import VehicleCard from "../components/VehicleCard";
import BookingRequestModal from "../components/BookingRequestModal";
import { employeeService } from "../services/employee.service";

import type {
  EmployeeBookingInput,
  EmployeeVehicle,
} from "../types/employee";

import "../styles/employee.css";

export default function RequestVehiclePage() {
  const [vehicles, setVehicles] = useState<EmployeeVehicle[]>([]);
  const [selectedVehicle, setSelectedVehicle] =
    useState<EmployeeVehicle | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadVehicles() {
    try {
      setLoading(true);
      setError("");

      setVehicles(await employeeService.getVehicles());
    } catch {
      setError("Unable to load vehicles.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
  let active = true;

  Promise.resolve()
    .then(() => {
      if (active) {
        setLoading(true);
        setError("");
      }

      return employeeService.getVehicles();
    })
    .then((result) => {
      if (active) {
        setVehicles(result);
      }
    })
    .catch(() => {
      if (active) {
        setError("Unable to load vehicles.");
      }
    })
    .finally(() => {
      if (active) {
        setLoading(false);
      }
    });

  return () => {
    active = false;
  };
}, []);

  async function submitRequest(input: EmployeeBookingInput) {
    await employeeService.createBooking(input);

    setSelectedVehicle(null);

    setSuccess(
      "Your vehicle request has been submitted. The vehicle is now reserved while awaiting approval.",
    );

    await loadVehicles();

    window.setTimeout(() => setSuccess(""), 5000);
  }

  const term = search.trim().toLowerCase();

  const filteredVehicles = vehicles.filter((vehicle) => {
    return (
      vehicle.make.toLowerCase().includes(term) ||
      vehicle.model.toLowerCase().includes(term) ||
      vehicle.registrationNumber.toLowerCase().includes(term)
    );
  });

  const availableCount = vehicles.filter(
    (vehicle) => vehicle.status === "AVAILABLE",
  ).length;

  return (
    <div className="dashboard-page employee-page">
      <header className="dashboard-page-heading">
        <div>
          <span className="dashboard-eyebrow">EMPLOYEE PORTAL</span>
          <h1>Request a Vehicle</h1>
          <p>
            Browse company vehicles and submit a journey request.
          </p>
        </div>
      </header>

      {success && (
        <div className="employee-success-message">
          {success}
        </div>
      )}

      {error && (
        <div className="employee-form-error">
          {error}
        </div>
      )}

      <div className="employee-page-toolbar">
        <div>
          <h2>Company vehicles</h2>
          <p>
            {availableCount} of {vehicles.length} vehicles currently available
          </p>
        </div>

        <label className="employee-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search vehicles..."
          />
        </label>
      </div>

      {loading ? (
        <div className="employee-empty-state">
          Loading vehicles...
        </div>
      ) : filteredVehicles.length === 0 ? (
        <div className="employee-empty-state">
          <CarFront size={36} />
          <h3>No vehicles found</h3>
          <p>
            There are no matching vehicles at the moment.
          </p>
        </div>
      ) : (
        <div className="employee-vehicle-grid">
          {filteredVehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              onRequest={setSelectedVehicle}
            />
          ))}
        </div>
      )}

      {selectedVehicle && (
        <BookingRequestModal
          vehicle={selectedVehicle}
          onClose={() => setSelectedVehicle(null)}
          onSubmit={submitRequest}
        />
      )}
    </div>
  );
}
