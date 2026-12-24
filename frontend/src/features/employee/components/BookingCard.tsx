// frontend/src/features/employee/components/BookingCard.tsx:
import {
  CalendarDays,
  CarFront,
  MapPin,
  Users,
  Gauge,
} from "lucide-react";

import type { EmployeeBooking } from "../types/employee";

interface Props {
  booking: EmployeeBooking;
  onCancel?: (id: string) => void;
}

const statusLabels: Record<string, string> = {
  PENDING: "Pending approval",
  APPROVED: "Vehicle out / awaiting return",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
  COMPLETED: "Returned",
};

function formatKm(value: number | null | undefined): string {
  return value == null ? "Not recorded" : `${value.toLocaleString()} KM`;
}

export default function BookingCard({ booking, onCancel }: Props) {
  const canCancel = booking.status === "PENDING";
  const isApproved = booking.status === "APPROVED";
  const isCompleted = booking.status === "COMPLETED";

  return (
    <article className="employee-booking-card">
      <div className="employee-booking-top">
        <div className="employee-booking-vehicle">
          <div className="employee-booking-icon">
            <CarFront />
          </div>
          <div>
            <h3>
              {booking.vehicle.make} {booking.vehicle.model}
            </h3>
            <span>{booking.vehicle.registrationNumber}</span>
          </div>
        </div>

        <span
          className={`employee-status status-${booking.status.toLowerCase()}`}
        >
          {statusLabels[booking.status] ?? booking.status}
        </span>
      </div>

      <div className="employee-booking-details">
        <div>
          <MapPin size={17} />
          <span>{booking.destination}</span>
        </div>

        <div>
          <CalendarDays size={17} />
          <span>
            {new Date(booking.startAt).toLocaleString()} –{" "}
            {new Date(booking.endAt).toLocaleString()}
          </span>
        </div>

        <div>
          <Users size={17} />
          <span>{booking.numberOfPassengers} passengers</span>
        </div>

        <div>
          <span>Driver: {booking.driverName}</span>
        </div>
      </div>

      <p className="employee-booking-purpose">{booking.purpose}</p>

      {booking.passengers?.length > 0 && (
        <details className="employee-passenger-details">
          <summary>View passenger names</summary>
          <ul>
            {booking.passengers.map((passenger) => (
              <li key={passenger.id}>{passenger.name}</li>
            ))}
          </ul>
        </details>
      )}

      {booking.approvals?.[0] && (
        <div className="employee-approval-note">
          <strong>
            {booking.approvals[0].decision === "APPROVED"
              ? "Approved by"
              : "Reviewed by"}{" "}
            {booking.approvals[0].approver.name}
          </strong>

          {booking.approvals[0].comment && (
            <p>{booking.approvals[0].comment}</p>
          )}
        </div>
      )}

      {(isApproved || isCompleted) && (
        <div className="employee-approval-note">
          <strong>
            <Gauge size={16} style={{ verticalAlign: "middle" }} /> Trip
            odometer
          </strong>

          <p>Starting reading: {formatKm(booking.startOdometerKm)}</p>

          {isCompleted ? (
            <>
              <p>Final reading: {formatKm(booking.endOdometerKm)}</p>
              <p>Distance travelled: {formatKm(booking.distanceTravelledKm)}</p>

              {booking.returnCondition && (
                <p>
                  Return condition:{" "}
                  {booking.returnCondition.replaceAll("_", " ")}
                </p>
              )}

              {booking.returnedAt && (
                <p>
                  Returned on:{" "}
                  {new Date(booking.returnedAt).toLocaleString()}
                </p>
              )}

              {booking.returnedBy && (
                <p>Return recorded by: {booking.returnedBy.name}</p>
              )}

              {booking.returnNotes && (
                <p>Return notes: {booking.returnNotes}</p>
              )}
            </>
          ) : (
            <p>
              The vehicle is still assigned to this booking. It will move to
              your booking history after the administrator records its return.
            </p>
          )}
        </div>
      )}

      <footer className="employee-booking-footer">
        <span>
          Requested {new Date(booking.createdAt).toLocaleDateString()}
        </span>

        {canCancel && onCancel && (
          <button
            type="button"
            className="employee-cancel-button"
            onClick={() => onCancel(booking.id)}
          >
            Cancel request
          </button>
        )}
      </footer>
    </article>
  );
}
