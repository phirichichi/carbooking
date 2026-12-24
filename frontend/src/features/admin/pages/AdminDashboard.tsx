// frontend/src/features/admin/pages/AdminDashboard.tsx
import { useCallback, useEffect, useState } from "react";

import {
  Activity,
  CarFront,
  ClipboardList,
  Users,
  RefreshCw,
} from "lucide-react";

import {
  adminService,
  type AdminDashboardStats,
} from "../services/admin.service";

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const dashboardStats = await adminService.getDashboardStats();

      setStats(dashboardStats);
    } catch (err) {
      console.error("Failed to load admin dashboard:", err);

      setError(
        "Unable to load dashboard information. Please check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    adminService
      .getDashboardStats()
      .then((dashboardStats) => {
        if (active) {
          setStats(dashboardStats);
          setError("");
        }
      })
      .catch((err: unknown) => {
        console.error("Failed to load admin dashboard:", err);

        if (active) {
          setError(
            "Unable to load dashboard information. Please check your connection and try again.",
          );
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

  function handleRetry() {
    void loadDashboard();
  }

  return (
    <div className="dashboard-page">
      <section className="dashboard-page-heading">
        <div>
          <span className="dashboard-eyebrow">ADMINISTRATION</span>

          <h1>Administrator dashboard</h1>

          <p>
            Manage company vehicles, employee accounts and
            transport bookings from one place.
          </p>
        </div>
      </section>

      <section className="dashboard-welcome">
        <div>
          <h2>Company transport overview</h2>

          <p>
            Monitor your fleet, employee accounts and vehicle
            booking activities from one central workspace.
          </p>
        </div>

        <CarFront size={54} />
      </section>

      <section className="dashboard-stats">
        <article className="stat-card">
          <Users />

          <span>Employees</span>

          <strong>
            {loading ? "..." : stats?.employees ?? 0}
          </strong>

          <small>
            {loading
              ? "Loading employee information..."
              : `${stats?.activeEmployees ?? 0} active employees`}
          </small>
        </article>

        <article className="stat-card">
          <CarFront />

          <span>Company vehicles</span>

          <strong>
            {loading ? "..." : stats?.vehicles ?? 0}
          </strong>

          <small>
            {loading
              ? "Loading vehicle information..."
              : `${stats?.availableVehicles ?? 0} available vehicles`}
          </small>
        </article>

        <article className="stat-card">
          <ClipboardList />

          <span>Booking requests</span>

          <strong>
            {loading ? "..." : stats?.bookings ?? 0}
          </strong>

          <small>
            {loading
              ? "Loading booking information..."
              : `${stats?.pendingBookingRequests ?? 0} awaiting approval`}
          </small>
        </article>

        <article className="stat-card">
          <Activity />

          <span>Pending approvals</span>

          <strong>
            {loading ? "..." : stats?.pendingApprovals ?? 0}
          </strong>

          <small>
            {loading
              ? "Loading approval information..."
              : `${stats?.pendingEmployeeApprovals ?? 0} employee accounts · ${stats?.pendingBookingRequests ?? 0} bookings`}
          </small>
        </article>
      </section>

      {error && (
        <section className="dashboard-placeholder">
          <h2>Dashboard information unavailable</h2>

          <p>{error}</p>

          <button
            type="button"
            onClick={handleRetry}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </section>
      )}

      {!loading && !error && (
        <section className="dashboard-placeholder">
          <h2>Management overview</h2>

          <p>
            Your dashboard is connected to the system database.
            The figures above reflect the current employee,
            vehicle and booking records.
          </p>
        </section>
      )}
    </div>
  );
}
