// frontend/src/features/employee/components/BookingRequestModal.tsx
import { useState } from "react";
import { X, Plus, Trash2 } from "lucide-react";

import type {
  EmployeeBookingInput,
  EmployeeVehicle,
} from "../types/employee";

interface Props {
  vehicle: EmployeeVehicle;
  onClose: () => void;
  onSubmit: (input: EmployeeBookingInput) => Promise<void>;
}

export default function BookingRequestModal({
  vehicle,
  onClose,
  onSubmit,
}: Props) {
  const [destination, setDestination] = useState("");
  const [purpose, setPurpose] = useState("");
  const [driverName, setDriverName] = useState("");
  const [driverPhone, setDriverPhone] = useState("");
  const [passengers, setPassengers] = useState<string[]>([]);
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const addPassenger = () => {
    if (passengers.length + 1 >= vehicle.seats) {
      setError("The vehicle does not have enough seats for another passenger.");
      return;
    }

    setPassengers((current) => [...current, ""]);
    setError("");
  };

  const updatePassenger = (index: number, value: string) => {
    setPassengers((current) =>
      current.map((name, i) => i === index ? value : name),
    );
  };

  const removePassenger = (index: number) => {
    setPassengers((current) => current.filter((_, i) => i !== index));
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (passengers.some((name) => !name.trim())) {
      setError("Please enter the name of every passenger.");
      return;
    }

    if (new Date(startAt) <= new Date()) {
      setError("The start date must be in the future.");
      return;
    }

    if (new Date(endAt) <= new Date(startAt)) {
      setError("The end date must be after the start date.");
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit({
        vehicleId: vehicle.id,
        destination,
        purpose,
        driverName,
        driverPhone,
        numberOfPassengers: passengers.length,
        passengerNames: passengers.map((name) => name.trim()),
        startAt: new Date(startAt).toISOString(),
        endAt: new Date(endAt).toISOString(),
      });

      onClose();
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response &&
        typeof err.response.data === "object" &&
        err.response.data !== null &&
        "message" in err.response.data
          ? String(err.response.data.message)
          : "Unable to submit the vehicle request.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="employee-modal-backdrop" onMouseDown={onClose}>
      <section
        className="employee-request-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-request-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="employee-modal-header">
          <div>
            <span>VEHICLE REQUEST</span>
            <h2 id="employee-request-title">
              {vehicle.make} {vehicle.model}
            </h2>
            <p>{vehicle.registrationNumber} · {vehicle.seats} seats</p>
          </div>

          <button type="button" onClick={onClose} aria-label="Close">
            <X />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="employee-request-form">
          <h3>Journey details</h3>

          <label>
            Destination
            <input
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Where are you travelling?"
            />
          </label>

          <label>
            Purpose of journey
            <textarea
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Explain the purpose of this journey"
              rows={3}
            />
          </label>

          <div className="employee-form-grid">
            <label>
              Start date and time
              <input
                type="datetime-local"
                required
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
              />
            </label>

            <label>
              End date and time
              <input
                type="datetime-local"
                required
                value={endAt}
                onChange={(e) => setEndAt(e.target.value)}
              />
            </label>
          </div>

          <h3>Driver details</h3>

          <div className="employee-form-grid">
            <label>
              Driver name
              <input
                required
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                placeholder="Full name"
              />
            </label>

            <label>
              Driver phone number
              <input
                required
                type="tel"
                value={driverPhone}
                onChange={(e) => setDriverPhone(e.target.value)}
                placeholder="Phone number"
              />
            </label>
          </div>

          <div className="employee-passenger-heading">
            <div>
              <h3>Passengers</h3>
              <p>Driver is not included in this passenger list.</p>
            </div>

            <span>{passengers.length} / {vehicle.seats - 1}</span>
          </div>

          {passengers.map((passenger, index) => (
            <div className="employee-passenger-row" key={index}>
              <input
                required
                value={passenger}
                onChange={(e) => updatePassenger(index, e.target.value)}
                placeholder={`Passenger ${index + 1} full name`}
              />

              <button
                type="button"
                onClick={() => removePassenger(index)}
                aria-label={`Remove passenger ${index + 1}`}
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}

          <button
            type="button"
            className="employee-add-passenger"
            onClick={addPassenger}
            disabled={passengers.length >= vehicle.seats - 1}
          >
            <Plus size={16} /> Add passenger
          </button>

          {error && <p className="employee-form-error">{error}</p>}

          <footer className="employee-modal-actions">
            <button type="button" className="employee-secondary-button" onClick={onClose}>
              Cancel
            </button>

            <button
              type="submit"
              className="employee-primary-button"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}