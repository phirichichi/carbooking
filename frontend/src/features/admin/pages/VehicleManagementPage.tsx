// frontend/src/features/admin/pages/VehicleManagementPage.tsx
import { useCallback, useEffect, useMemo, useState } from "react";

import { Plus, Search, CarFront } from "lucide-react";
import axios from "axios";

import Modal from "../../../shared/components/Modal";
import VehicleForm from "../components/VehicleForm";
import VehicleTable from "../components/VehicleTable";

import { vehicleService } from "../../../services/vehicle.service";

import type {
  Vehicle,
  VehicleInput,
} from "../../../shared/types/vehicle";

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      "The request could not be completed."
    );
  }

  return error instanceof Error
    ? error.message
    : "An unexpected error occurred.";
}

export default function VehicleManagementPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] =
    useState<Vehicle | null>(null);
  const [viewVehicle, setViewVehicle] =
    useState<Vehicle | null>(null);

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await vehicleService.getAll();

      setVehicles(result);
    } catch (err) {
      throw new Error(getErrorMessage(err), {
        cause: err,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    vehicleService
      .getAll()
      .then((result) => {
        if (active) {
          setVehicles(result);
          setError("");
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(getErrorMessage(err));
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

  const filteredVehicles = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return vehicles;
    }

    return vehicles.filter((vehicle) =>
      [
        vehicle.registrationNumber,
        vehicle.make,
        vehicle.model,
        vehicle.color ?? "",
        vehicle.status,
      ].some((value) =>
        value.toLowerCase().includes(term),
      ),
    );
  }, [vehicles, search]);

  function openCreate() {
    setSelectedVehicle(null);
    setFormOpen(true);
  }

  function openEdit(vehicle: Vehicle) {
    setSelectedVehicle(vehicle);
    setFormOpen(true);
  }

  async function handleSave(input: VehicleInput) {
    setSaving(true);
    setError("");

    try {
      if (selectedVehicle) {
        await vehicleService.update(selectedVehicle.id, input);
      } else {
        await vehicleService.create(input);
      }

      setFormOpen(false);
      setSelectedVehicle(null);

      await loadVehicles();
    } catch (err) {
      throw new Error(getErrorMessage(err), {
        cause: err,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="dashboard-eyebrow">
            FLEET MANAGEMENT
          </span>

          <h1>Vehicle Management</h1>

          <p>
            Add, view and maintain your company's vehicle information.
          </p>
        </div>

        <button
          type="button"
          className="button-primary"
          onClick={openCreate}
        >
          <Plus size={18} />
          Add vehicle
        </button>
      </div>

      <div className="management-summary">
        <div>
          <span>Total vehicles</span>
          <strong>{vehicles.length}</strong>
        </div>

        <div>
          <span>Available</span>
          <strong>
            {vehicles.filter((v) => v.status === "AVAILABLE").length}
          </strong>
        </div>

        <div>
          <span>Maintenance</span>
          <strong>
            {vehicles.filter((v) => v.status === "MAINTENANCE").length}
          </strong>
        </div>

        <div>
          <span>Inactive</span>
          <strong>
            {vehicles.filter((v) => v.status === "INACTIVE").length}
          </strong>
        </div>
      </div>

      <div className="management-panel">
        <div className="panel-toolbar">
          <div>
            <h2>Company vehicles</h2>
            <p>{filteredVehicles.length} vehicle(s) displayed</p>
          </div>

          <label className="search-field">
            <Search size={17} />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search registration, make or model"
            />
          </label>
        </div>

        {error && <div className="form-error">{error}</div>}

        {loading ? (
          <div className="table-loading">
            Loading vehicles...
          </div>
        ) : (
          <VehicleTable
            vehicles={filteredVehicles}
            onEdit={openEdit}
            onView={setViewVehicle}
          />
        )}
      </div>

      {formOpen && (
        <Modal
          title={selectedVehicle ? "Edit vehicle" : "Add vehicle"}
          onClose={() => {
            if (!saving) {
              setFormOpen(false);
            }
          }}
          size="large"
        >
          <VehicleForm
            vehicle={selectedVehicle}
            saving={saving}
            onSubmit={handleSave}
            onCancel={() => setFormOpen(false)}
          />
        </Modal>
      )}

      {viewVehicle && (
        <Modal
          title="Vehicle information"
          onClose={() => setViewVehicle(null)}
        >
          <div className="vehicle-details">
            <div className="vehicle-details-icon">
              <CarFront size={32} />
            </div>

            <h3>
              {viewVehicle.make} {viewVehicle.model}
            </h3>

            <p>{viewVehicle.registrationNumber}</p>

            <dl>
              <div>
                <dt>Registration</dt>
                <dd>{viewVehicle.registrationNumber}</dd>
              </div>

              <div>
                <dt>Make</dt>
                <dd>{viewVehicle.make}</dd>
              </div>

              <div>
                <dt>Model</dt>
                <dd>{viewVehicle.model}</dd>
              </div>

              <div>
                <dt>Year</dt>
                <dd>{viewVehicle.year ?? "Not specified"}</dd>
              </div>

              <div>
                <dt>Colour</dt>
                <dd>{viewVehicle.color || "Not specified"}</dd>
              </div>

              <div>
                <dt>Seats</dt>
                <dd>{viewVehicle.seats}</dd>
              </div>

              <div>
                <dt>Status</dt>
                <dd>{viewVehicle.status}</dd>
              </div>
            </dl>

            <button
              type="button"
              className="button-primary button-full"
              onClick={() => {
                setViewVehicle(null);
                openEdit(viewVehicle);
              }}
            >
              Edit vehicle
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
