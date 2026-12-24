// frontend/src/features/admin/components/VehicleForm.tsx
import { useState, type FormEvent } from "react";
import type {
  Vehicle,
  VehicleInput,
  VehicleStatus,
} from "../../../shared/types/vehicle";

interface VehicleFormProps {
  vehicle?: Vehicle | null;
  saving: boolean;
  onSubmit: (data: VehicleInput) => Promise<void>;
  onCancel: () => void;
}

function createFormData(vehicle?: Vehicle | null): VehicleInput {
  if (!vehicle) {
    return {
      registrationNumber: "",
      make: "",
      model: "",
      year: null,
      color: "",
      seats: 5,
      status: "AVAILABLE",
    };
  }

  return {
    registrationNumber: vehicle.registrationNumber,
    make: vehicle.make,
    model: vehicle.model,
    year: vehicle.year,
    color: vehicle.color ?? "",
    seats: vehicle.seats,
    status: vehicle.status,
  };
}

export default function VehicleForm({
  vehicle,
  saving,
  onSubmit,
  onCancel,
}: VehicleFormProps) {
  const vehicleKey = vehicle?.id ?? null;

  const [previousVehicleKey, setPreviousVehicleKey] =
    useState(vehicleKey);

  const [form, setForm] = useState<VehicleInput>(
    () => createFormData(vehicle),
  );

  const [error, setError] = useState("");

  // Reset the form when switching between vehicles or
  // switching between edit mode and create mode.
  if (previousVehicleKey !== vehicleKey) {
    setPreviousVehicleKey(vehicleKey);
    setForm(createFormData(vehicle));
    setError("");
  }

  function update<K extends keyof VehicleInput>(
    key: K,
    value: VehicleInput[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError("");

    if (
      !form.registrationNumber.trim() ||
      !form.make.trim() ||
      !form.model.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (
      !Number.isInteger(form.seats) ||
      form.seats < 1 ||
      form.seats > 100
    ) {
      setError("Seating capacity must be between 1 and 100.");
      return;
    }

    if (
      form.year !== null &&
      (!Number.isInteger(form.year) ||
        form.year < 1950 ||
        form.year > new Date().getFullYear() + 1)
    ) {
      setError("Please enter a valid vehicle year.");
      return;
    }

    try {
      await onSubmit({
        ...form,
        registrationNumber: form.registrationNumber
          .trim()
          .toUpperCase(),
        make: form.make.trim(),
        model: form.model.trim(),
        color: form.color?.trim() || null,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save vehicle.",
      );
    }
  }

  return (
    <form className="vehicle-form" onSubmit={handleSubmit}>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      <div className="form-grid">
        <label>
          Registration number *
          <input
            value={form.registrationNumber}
            onChange={(event) =>
              update("registrationNumber", event.target.value)
            }
            placeholder="e.g. ABC 1234"
            maxLength={30}
            required
          />
        </label>

        <label>
          Make *
          <input
            value={form.make}
            onChange={(event) =>
              update("make", event.target.value)
            }
            placeholder="e.g. Toyota"
            maxLength={60}
            required
          />
        </label>

        <label>
          Model *
          <input
            value={form.model}
            onChange={(event) =>
              update("model", event.target.value)
            }
            placeholder="e.g. Hilux"
            maxLength={60}
            required
          />
        </label>

        <label>
          Year
          <input
            type="number"
            min={1950}
            max={new Date().getFullYear() + 1}
            value={form.year ?? ""}
            onChange={(event) =>
              update(
                "year",
                event.target.value
                  ? Number(event.target.value)
                  : null,
              )
            }
          />
        </label>

        <label>
          Colour
          <input
            value={form.color ?? ""}
            onChange={(event) =>
              update("color", event.target.value)
            }
            placeholder="e.g. White"
            maxLength={40}
          />
        </label>

        <label>
          Seating capacity *
          <input
            type="number"
            min={1}
            max={100}
            value={form.seats}
            onChange={(event) =>
              update("seats", Number(event.target.value))
            }
            required
          />
        </label>

        <label className="form-full-width">
          Vehicle status
          <select
            value={form.status}
            onChange={(event) =>
              update(
                "status",
                event.target.value as VehicleStatus,
              )
            }
          >
            <option value="AVAILABLE">Available</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </label>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="button-secondary"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="button-primary"
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : vehicle
              ? "Save changes"
              : "Add vehicle"}
        </button>
      </div>
    </form>
  );
}
