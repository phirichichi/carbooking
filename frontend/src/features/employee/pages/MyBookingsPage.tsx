// frontend/src/features/employee/pages/MyBookingsPage.tsx

import { useCallback, useEffect, useState } from "react";

import BookingCard from "../components/BookingCard";
import { employeeService } from "../services/employee.service";
import type {
  EmployeeBooking,
  EmployeeBookingFilter,
} from "../types/employee";

import "../styles/employee.css";

type Tab = "ACTIVE" | "HISTORY";

export default function MyBookingsPage() {
  const [tab, setTab] = useState<Tab>("ACTIVE");
  const [bookings, setBookings] = useState<EmployeeBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await employeeService.getBookings({
        limit: 100,
      });

      setBookings(result.bookings);
    } catch {
      setError("Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    employeeService
      .getBookings({ limit: 100 })
      .then((result) => {
        if (active) setBookings(result.bookings);
      })
      .catch(() => {
        if (active) setError("Unable to load your bookings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleCancel(id: string) {
    if (!window.confirm("Are you sure you want to cancel this request?")) {
      return;
    }

    try {
      setError("");
      await employeeService.cancelBooking(id);
      await loadBookings();
    } catch {
      setError("Unable to cancel this booking request.");
    }
  }

  const activeStatuses: EmployeeBookingFilter[] = [
    "PENDING",
    "APPROVED",
  ];

  const historyStatuses: EmployeeBookingFilter[] = [
    "REJECTED",
    "CANCELLED",
    "COMPLETED",
  ];

  const visibleBookings = bookings.filter((booking) =>
    (tab === "ACTIVE" ? activeStatuses : historyStatuses).includes(
      booking.status,
    ),
  );

  return (
    <div className="dashboard-page employee-page">
      <header className="dashboard-page-heading">
        <div>
          <span className="dashboard-eyebrow">EMPLOYEE PORTAL</span>
          <h1>My Bookings</h1>
          <p>Track your vehicle requests and booking history.</p>
        </div>

        <button
          type="button"
          className="button-secondary"
          onClick={() => void loadBookings()}
          disabled={loading}
        >
          Refresh
        </button>
      </header>

      <div className="employee-tabs">
        <button
          type="button"
          className={tab === "ACTIVE" ? "active" : ""}
          onClick={() => setTab("ACTIVE")}
        >
          Active requests
        </button>

        <button
          type="button"
          className={tab === "HISTORY" ? "active" : ""}
          onClick={() => setTab("HISTORY")}
        >
          Booking history
        </button>
      </div>

      {error && (
        <div className="employee-form-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="employee-empty-state">
          Loading your bookings...
        </div>
      ) : visibleBookings.length === 0 ? (
        <div className="employee-empty-state">
          <h3>
            {tab === "ACTIVE"
              ? "No active requests"
              : "No booking history"}
          </h3>

          <p>
            {tab === "ACTIVE"
              ? "Your pending and approved bookings will appear here."
              : "Rejected, cancelled and completed bookings will appear here."}
          </p>
        </div>
      ) : (
        <div className="employee-booking-list">
          {visibleBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}