// frontend/src/features/employee/pages/EmployeeDashboard.tsx
import { useEffect, useState } from "react";
import {
  CalendarDays,
  CarFront,
  Clock3,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

import { employeeService } from "../services/employee.service";
import BookingCard from "../components/BookingCard";

import type { EmployeeDashboardData } from "../types/employee";

import "../styles/employee.css";

export default function EmployeeDashboard() {
  const [dashboard, setDashboard] =
    useState<EmployeeDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await employeeService.getDashboard();
        setDashboard(data);
      } catch {
        setError("Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    }

    void loadDashboard();
  }, []);

  const stats = dashboard?.statistics;

  return (
    <div className="dashboard-page employee-page">
      <header className="dashboard-page-heading">
        <div>
          <span className="dashboard-eyebrow">EMPLOYEE PORTAL</span>
          <h1>My Dashboard</h1>
          <p>
            Manage your active company transport requests and monitor your
            bookings.
          </p>
        </div>
      </header>

      <section className="dashboard-welcome employee-welcome">
        <div>
          <h2>Your company transport</h2>
          <p>
            Request a vehicle for official journeys and monitor your active
            requests.
          </p>

          <Link to="/employee/request" className="employee-welcome-link">
            Request a vehicle <ArrowRight size={17} />
          </Link>
        </div>

        <CarFront size={54} />
      </section>

      {error && (
        <div className="employee-form-error" role="alert">
          {error}
        </div>
      )}

      <section className="dashboard-stats employee-dashboard-stats">
        <article className="stat-card">
          <CalendarDays />
          <span>Active requests</span>
          <strong>
            {loading ? "..." : stats?.activeRequests ?? 0}
          </strong>
        </article>

        <article className="stat-card">
          <Clock3 />
          <span>Pending approval</span>
          <strong>
            {loading ? "..." : stats?.pendingRequests ?? 0}
          </strong>
        </article>

        <article className="stat-card">
          <CarFront />
          <span>Approved bookings</span>
          <strong>
            {loading ? "..." : stats?.approvedBookings ?? 0}
          </strong>
        </article>
      </section>

      <section className="employee-recent-section">
        <div className="employee-page-toolbar">
          <div>
            <h2>Active transport requests</h2>
            <p>
              Your latest pending and approved vehicle requests.
            </p>
          </div>

          <Link to="/employee/bookings" className="employee-text-link">
            View booking history <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="employee-empty-state">
            Loading active requests...
          </div>
        ) : dashboard?.recentBookings.length ? (
          <div className="employee-booking-list">
            {dashboard.recentBookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
              />
            ))}
          </div>
        ) : (
          <div className="employee-empty-state">
            <CarFront size={36} />
            <h3>No active requests</h3>
            <p>
              You currently have no pending or approved vehicle bookings.
            </p>

            <Link
              to="/employee/request"
              className="employee-primary-button"
            >
              Request a vehicle
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
