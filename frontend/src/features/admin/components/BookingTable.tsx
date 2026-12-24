// frontend/src/features/admin/components/BookingTable.tsx

import type { Booking } from "../../../shared/types/booking";

interface BookingTableProps {
  bookings: Booking[];
  showActions?: boolean;
  onApprove?: (booking: Booking) => void;
  onReject?: (booking: Booking) => void;
  onReturn?: (booking: Booking) => void;
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatDistance(value: number | null | undefined): string {
  if (value == null) return "—";

  return `${value.toLocaleString()} km`;
}

function getPassengerNames(booking: Booking): string {
  const passengers = booking.passengers ?? [];

  if (passengers.length === 0) {
    return "No passengers";
  }

  return passengers
    .map((passenger) => passenger.name)
    .join(", ");
}

function getRejectionApproval(booking: Booking) {
  return (
    booking.approvals?.find(
      (approval) => approval.decision === "REJECTED",
    ) ?? null
  );
}

function RejectionDetails({ booking }: { booking: Booking }) {
  if (booking.status !== "REJECTED") {
    return <span>—</span>;
  }

  const rejection = getRejectionApproval(booking);

  if (!rejection) {
    return (
      <small>
        Rejection details are not available.
      </small>
    );
  }

  return (
    <div className="booking-rejection-details">
      <strong>Reason</strong>
      <p>{rejection.comment || "No reason was recorded."}</p>

      <strong>Rejected by</strong>
      <small>{rejection.approver.name}</small>
      <small>{rejection.approver.email}</small>

      <small>
        {formatDateTime(rejection.createdAt)}
      </small>
    </div>
  );
}

export default function BookingTable({
  bookings,
  showActions = false,
  onApprove,
  onReject,
  onReturn,
}: BookingTableProps) {
  if (bookings.length === 0) {
    return (
      <div className="empty-state">
        <h3>No bookings found</h3>
        <p>There are no bookings matching the selected criteria.</p>
      </div>
    );
  }

  return (
    <div className="data-table-wrapper">
      <table className="data-table booking-data-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Driver</th>
            <th>Driver Phone</th>
            <th>Passengers</th>
            <th>Vehicle</th>
            <th>Destination</th>
            <th>Start</th>
            <th>End</th>
            <th>Status</th>
            <th>Trip KM</th>
            <th>Rejection Details</th>
            {showActions && <th>Actions</th>}
          </tr>
        </thead>

        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id}>
              <td>
                <strong>{booking.user?.name ?? "—"}</strong>
                <small>{booking.user?.email ?? "—"}</small>
              </td>

              <td>
                <strong>{booking.driverName || "—"}</strong>
              </td>

              <td>{booking.driverPhone || "—"}</td>

              <td>
                <strong>
                  {booking.numberOfPassengers}
                  {" "}
                  {booking.numberOfPassengers === 1
                    ? "passenger"
                    : "passengers"}
                </strong>
                <small>{getPassengerNames(booking)}</small>
              </td>

              <td>
                <strong>
                  {booking.vehicle?.registrationNumber ?? "—"}
                </strong>
                <small>
                  {[
                    booking.vehicle?.make,
                    booking.vehicle?.model,
                  ]
                    .filter(Boolean)
                    .join(" ") || "—"}
                </small>
              </td>

              <td>
                <strong>{booking.destination || "—"}</strong>
                <small>{booking.purpose || "—"}</small>
              </td>

              <td>{formatDateTime(booking.startAt)}</td>
              <td>{formatDateTime(booking.endAt)}</td>

              <td>
                <span
                  className={`status-badge status-${booking.status.toLowerCase()}`}
                >
                  {booking.status}
                </span>
              </td>

              <td>{formatDistance(booking.distanceTravelledKm)}</td>

              <td>
                <RejectionDetails booking={booking} />
              </td>

              {showActions && (
                <td>
                  <div className="table-actions booking-actions">
                    {booking.status === "PENDING" && (
                      <>
                        <button
                          type="button"
                          className="button-small button-approve"
                          onClick={() => onApprove?.(booking)}
                        >
                          Approve
                        </button>

                        <button
                          type="button"
                          className="button-small button-reject"
                          onClick={() => onReject?.(booking)}
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {booking.status === "APPROVED" && (
                      <button
                        type="button"
                        className="button-small button-approve"
                        onClick={() => onReturn?.(booking)}
                      >
                        Mark as Returned
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}