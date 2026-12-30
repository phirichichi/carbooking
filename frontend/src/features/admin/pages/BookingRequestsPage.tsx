// frontend/src/features/admin/pages/BookingRequestsPage.tsx
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { ClipboardList, RefreshCw } from "lucide-react";

import BookingTable from "../components/BookingTable";
import Modal from "../../../shared/components/Modal";
import { bookingService } from "../../../services/booking.service";

import type {
  Booking,
  VehicleReturnCondition,
} from "../../../shared/types/booking";

type DecisionSelection = {
  booking: Booking;
  decision: "APPROVED" | "REJECTED";
};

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

export default function BookingRequestsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const [selected, setSelected] =
    useState<DecisionSelection | null>(null);

  const [startOdometerKm, setStartOdometerKm] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  const [returningBooking, setReturningBooking] =
    useState<Booking | null>(null);

  const [legacyStartOdometerKm, setLegacyStartOdometerKm] =
    useState("");

  const [endOdometerKm, setEndOdometerKm] = useState("");

  const [returnCondition, setReturnCondition] =
    useState<VehicleReturnCondition>("GOOD");

  const [returnNotes, setReturnNotes] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await bookingService.getRequests({
        page: 1,
        limit: 100,
      });

      setBookings(result.bookings);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    bookingService
      .getRequests({ page: 1, limit: 100 })
      .then((result) => {
        if (active) setBookings(result.bookings);
      })
      .catch((err: unknown) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function resetDecisionForm() {
    setSelected(null);
    setStartOdometerKm("");
    setRejectionReason("");
    setError("");
  }

  function closeDecisionDialog() {
    if (processing) return;
    resetDecisionForm();
  }

  async function handleDecision() {
    if (!selected || processing) return;

    const isApproval = selected.decision === "APPROVED";

    if (isApproval) {
      const startingKm = Number(startOdometerKm);

      if (
        startOdometerKm.trim() === "" ||
        !Number.isSafeInteger(startingKm) ||
        startingKm < 0
      ) {
        setError("Enter a valid starting odometer reading in KM.");
        return;
      }
    } else {
      const reason = rejectionReason.trim();

      if (reason.length < 5) {
        setError(
          "Please provide a rejection reason of at least 5 characters.",
        );
        return;
      }

      if (reason.length > 500) {
        setError("The rejection reason cannot exceed 500 characters.");
        return;
      }
    }

    setProcessing(true);
    setError("");

    try {
      if (isApproval) {
        await bookingService.decide(
          selected.booking.id,
          "APPROVED",
          {
            startOdometerKm: Number(startOdometerKm),
          },
        );
      } else {
        await bookingService.decide(
          selected.booking.id,
          "REJECTED",
          {
            comment: rejectionReason.trim(),
          },
        );
      }

      resetDecisionForm();
      await loadBookings();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setProcessing(false);
    }
  }

  async function handleReturn() {
    if (!returningBooking || processing) return;

    const savedStartingKm = returningBooking.startOdometerKm;

    const startingKm =
      savedStartingKm ?? Number(legacyStartOdometerKm);

    const endingKm = Number(endOdometerKm);

    if (
      savedStartingKm === null &&
      (
        legacyStartOdometerKm.trim() === "" ||
        !Number.isSafeInteger(startingKm) ||
        startingKm < 0
      )
    ) {
      setError("Enter a valid starting odometer reading in KM.");
      return;
    }

    if (
      endOdometerKm.trim() === "" ||
      !Number.isSafeInteger(endingKm) ||
      endingKm < 0
    ) {
      setError("Enter a valid final odometer reading in KM.");
      return;
    }

    if (endingKm < startingKm) {
      setError(
        `The final odometer cannot be lower than the starting reading of ${startingKm.toLocaleString()} KM.`,
      );
      return;
    }

    setProcessing(true);
    setError("");

    try {
      await bookingService.returnBooking(returningBooking.id, {
        ...(savedStartingKm === null
          ? { startOdometerKm: startingKm }
          : {}),
        endOdometerKm: endingKm,
        returnCondition,
        returnNotes: returnNotes.trim() || undefined,
      });

      setReturningBooking(null);
      setLegacyStartOdometerKm("");
      setEndOdometerKm("");
      setReturnCondition("GOOD");
      setReturnNotes("");

      await loadBookings();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setProcessing(false);
    }
  }

  function openApprovalDialog(booking: Booking) {
    setError("");
    setStartOdometerKm("");
    setRejectionReason("");

    setSelected({
      booking,
      decision: "APPROVED",
    });
  }

  function openRejectionDialog(booking: Booking) {
    setError("");
    setStartOdometerKm("");
    setRejectionReason("");

    setSelected({
      booking,
      decision: "REJECTED",
    });
  }

  function openReturnDialog(booking: Booking) {
    setError("");
    setReturningBooking(booking);
    setLegacyStartOdometerKm("");
    setEndOdometerKm("");
    setReturnCondition("GOOD");
    setReturnNotes("");
  }

  function closeReturnDialog() {
    if (processing) return;

    setReturningBooking(null);
    setLegacyStartOdometerKm("");
    setEndOdometerKm("");
    setReturnCondition("GOOD");
    setReturnNotes("");
    setError("");
  }

  function renderTripPeople(booking: Booking) {
    return (
      <div className="booking-modal-details">
        <div>
          <span>Driver</span>
          <strong>{booking.driverName || "—"}</strong>
        </div>

        <div>
          <span>Driver phone</span>
          <strong>{booking.driverPhone || "—"}</strong>
        </div>

        <div>
          <span>Passenger count</span>
          <strong>{booking.numberOfPassengers}</strong>
        </div>

        <div>
          <span>Passengers</span>
          <strong>
            {booking.passengers?.length
              ? booking.passengers
                  .map((passenger) => passenger.name)
                  .join(", ")
              : "No passengers recorded"}
          </strong>
        </div>
      </div>
    );
  }

  const pendingCount = bookings.filter(
    (booking) => booking.status === "PENDING",
  ).length;

  const activeCount = bookings.filter(
    (booking) => booking.status === "APPROVED",
  ).length;

  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="dashboard-eyebrow">
            BOOKING MANAGEMENT
          </span>

          <h1>Booking Requests</h1>

          <p>
            Review employee requests, approve trips and record actual
            vehicle returns.
          </p>
        </div>

        <button
          type="button"
          className="button-secondary"
          onClick={() => void loadBookings()}
          disabled={loading || processing}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="management-summary">
        <div>
          <span>Active bookings and requests</span>
          <strong>{bookings.length}</strong>
        </div>

        <div>
          <span>Awaiting approval</span>
          <strong>{pendingCount}</strong>
        </div>

        <div>
          <span>Vehicles currently out</span>
          <strong>{activeCount}</strong>
        </div>
      </div>

      <div className="management-panel">
        <div className="panel-toolbar">
          <div>
            <h2>Active bookings</h2>
            <p>
              Approved bookings remain active until the vehicle is
              physically returned and recorded.
            </p>
          </div>

          <ClipboardList size={25} />
        </div>

        {error && !selected && !returningBooking && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="table-loading">
            Loading booking requests...
          </div>
        ) : (
          <BookingTable
            bookings={bookings}
            showActions
            onApprove={openApprovalDialog}
            onReject={openRejectionDialog}
            onReturn={openReturnDialog}
          />
        )}
      </div>

      {/* Approve booking dialog */}
      {selected?.decision === "APPROVED" && (
        <Modal
          title="Approve booking request"
          onClose={closeDecisionDialog}
        >
          <form
            className="booking-modal-form"
            onSubmit={(event) => {
              event.preventDefault();
              void handleDecision();
            }}
          >
            <p className="booking-modal-description">
              Confirm the booking details and record the vehicle's
              starting odometer reading.
            </p>

            <div className="booking-modal-details">
              <div>
                <span>Employee</span>
                <strong>{selected.booking.user.name}</strong>
              </div>

              <div>
                <span>Vehicle</span>
                <strong>
                  {selected.booking.vehicle.registrationNumber}
                </strong>
              </div>

              <div>
                <span>Destination</span>
                <strong>{selected.booking.destination}</strong>
              </div>
            </div>

            {renderTripPeople(selected.booking)}

            <div className="booking-form-field">
              <label htmlFor="startOdometerKm">
                Starting odometer (KM)
              </label>

              <input
                id="startOdometerKm"
                className="form-input"
                type="number"
                min="0"
                step="1"
                required
                value={startOdometerKm}
                onChange={(event) => {
                  setStartOdometerKm(event.target.value);
                  setError("");
                }}
                placeholder="Enter actual starting reading"
              />
            </div>

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <div className="booking-modal-actions">
              <button
                type="button"
                className="button-secondary"
                disabled={processing}
                onClick={closeDecisionDialog}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="button-primary"
                disabled={processing}
              >
                {processing ? "Approving..." : "Confirm approval"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Reject booking dialog */}
      {selected?.decision === "REJECTED" && (
        <Modal
          title="Reject booking request"
          onClose={closeDecisionDialog}
        >
          <form
            className="booking-modal-form"
            onSubmit={(event) => {
              event.preventDefault();
              void handleDecision();
            }}
          >
            <p className="booking-modal-description">
              Please provide a reason for rejecting this booking.
              The employee will be able to see the reason and the
              administrator who rejected the request in their booking
              history.
            </p>

            <div className="booking-modal-details">
              <div>
                <span>Employee</span>
                <strong>{selected.booking.user.name}</strong>
              </div>

              <div>
                <span>Vehicle</span>
                <strong>
                  {selected.booking.vehicle.registrationNumber}
                </strong>
              </div>

              <div>
                <span>Destination</span>
                <strong>{selected.booking.destination}</strong>
              </div>
            </div>

            {renderTripPeople(selected.booking)}

            <div className="booking-form-field">
              <label htmlFor="rejectionReason">
                Reason for rejection
              </label>

              <textarea
                id="rejectionReason"
                className="form-input booking-return-textarea"
                rows={4}
                minLength={5}
                maxLength={500}
                required
                value={rejectionReason}
                onChange={(event) => {
                  setRejectionReason(event.target.value);
                  setError("");
                }}
                placeholder="Explain why this booking request is being rejected..."
              />

              <small>
                {rejectionReason.trim().length}/500 characters.
                At least 5 characters are required.
              </small>
            </div>

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <div className="booking-modal-actions">
              <button
                type="button"
                className="button-secondary"
                disabled={processing}
                onClick={closeDecisionDialog}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="button-danger"
                disabled={
                  processing ||
                  rejectionReason.trim().length < 5 ||
                  rejectionReason.trim().length > 500
                }
              >
                {processing ? "Rejecting..." : "Confirm rejection"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Vehicle return dialog */}
      {returningBooking && (
        <Modal
          title="Record vehicle return"
          size="large"
          onClose={closeReturnDialog}
        >
          <form
            className="booking-modal-form"
            onSubmit={(event) => {
              event.preventDefault();
              void handleReturn();
            }}
          >
            <p className="booking-modal-description">
              Confirm the vehicle's odometer reading and condition
              before completing this booking.
            </p>

            <div className="booking-modal-details">
              <div>
                <span>Vehicle</span>
                <strong>
                  {returningBooking.vehicle.registrationNumber}
                </strong>
              </div>

              <div>
                <span>Employee</span>
                <strong>{returningBooking.user.name}</strong>
              </div>

              <div>
                <span>Destination</span>
                <strong>{returningBooking.destination}</strong>
              </div>
            </div>

            {renderTripPeople(returningBooking)}

            {returningBooking.startOdometerKm !== null ? (
              <div className="booking-odometer-recorded">
                <div>
                  <span>Starting odometer</span>
                  <strong>
                    {returningBooking.startOdometerKm.toLocaleString()} KM
                  </strong>
                </div>

                <span className="booking-recorded-label">
                  Recorded at approval
                </span>
              </div>
            ) : (
              <div className="booking-legacy-notice">
                <strong>Starting reading not recorded</strong>
                <p>
                  This is an older booking. Enter the actual starting
                  odometer reading before recording the return.
                </p>
              </div>
            )}

            {returningBooking.startOdometerKm === null && (
              <div className="booking-form-field">
                <label htmlFor="legacyStartOdometer">
                  Starting odometer (KM)
                </label>

                <input
                  id="legacyStartOdometer"
                  className="form-input"
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={legacyStartOdometerKm}
                  onChange={(event) =>
                    setLegacyStartOdometerKm(event.target.value)
                  }
                  placeholder="Enter actual starting reading"
                />
              </div>
            )}

            <div className="booking-form-field">
              <label htmlFor="endOdometerKm">
                Final odometer (KM)
              </label>

              <input
                id="endOdometerKm"
                className="form-input"
                type="number"
                min={
                  returningBooking.startOdometerKm ??
                  (
                    legacyStartOdometerKm.trim() !== "" &&
                    Number.isSafeInteger(Number(legacyStartOdometerKm))
                      ? Number(legacyStartOdometerKm)
                      : 0
                  )
                }
                step="1"
                required
                value={endOdometerKm}
                onChange={(event) =>
                  setEndOdometerKm(event.target.value)
                }
                placeholder="e.g. 45385"
              />

              <small>
                The final reading must be equal to or greater than
                the starting reading.
              </small>
            </div>

            <div className="booking-form-field">
              <label htmlFor="returnCondition">
                Vehicle condition
              </label>

              <select
                id="returnCondition"
                className="form-input"
                value={returnCondition}
                onChange={(event) =>
                  setReturnCondition(
                    event.target.value as VehicleReturnCondition,
                  )
                }
              >
                <option value="GOOD">Good condition</option>
                <option value="MINOR_ISSUES">Minor issues</option>
                <option value="DAMAGED">Damaged</option>
                <option value="NEEDS_MAINTENANCE">
                  Needs maintenance
                </option>
              </select>
            </div>

            <div className="booking-form-field">
              <label htmlFor="returnNotes">
                Return notes
                <span className="optional-label">Optional</span>
              </label>

              <textarea
                id="returnNotes"
                className="form-input booking-return-textarea"
                rows={4}
                maxLength={1000}
                value={returnNotes}
                onChange={(event) =>
                  setReturnNotes(event.target.value)
                }
                placeholder="Describe any damage, issues or additional return information..."
              />
            </div>

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <div className="booking-modal-actions">
              <button
                type="button"
                className="button-secondary"
                disabled={processing}
                onClick={closeReturnDialog}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="button-primary"
                disabled={processing}
              >
                {processing
                  ? "Recording return..."
                  : "Confirm vehicle return"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}