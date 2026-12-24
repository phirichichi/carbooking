// frontend/src/features/admin/pages/BookingHistoryPage.tsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  Search,
  RefreshCw,
  Printer,
  FileText,
  FileSpreadsheet,
  FileType,
  X,
} from "lucide-react";

import axios from "axios";

import BookingTable from "../components/BookingTable";
import { bookingService } from "../../../services/booking.service";
import { vehicleService } from "../../../services/vehicle.service";
import {
  adminService,
  type BookingReportParams,
} from "../services/admin.service";

import type {
  Booking,
  BookingStatus,
  Pagination,
} from "../../../shared/types/booking";
import type { Vehicle } from "../../../shared/types/vehicle";

type DatePeriod = "ALL" | "DAILY" | "WEEKLY" | "MONTHLY" | "CUSTOM";
type ReportFormat = "PDF" | "WORD" | "EXCEL";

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

function getDateRange(
  period: DatePeriod,
  customStart: string,
  customEnd: string,
): { startDate?: string; endDate?: string } {
  if (period === "ALL") {
    return {};
  }

  const now = new Date();
  let start: Date;
  let end: Date;

  if (period === "CUSTOM") {
    if (!customStart || !customEnd) {
      return {};
    }

    start = new Date(`${customStart}T00:00:00`);
    end = new Date(`${customEnd}T23:59:59.999`);
  } else if (period === "DAILY") {
    start = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    end = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59,
      999,
    );
  } else if (period === "WEEKLY") {
    const day = now.getDay();
    const daysSinceMonday = (day + 6) % 7;

    start = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - daysSinceMonday,
    );

    end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
  } else {
    start = new Date(
      now.getFullYear(),
      now.getMonth(),
      1,
    );

    end = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59,
      999,
    );
  }

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    return {};
  }

  return {
    startDate: start.toISOString(),
    endDate: end.toISOString(),
  };
}

const emptyPagination: Pagination = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0,
};

export default function BookingHistoryPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [pagination, setPagination] = useState(emptyPagination);

  const [vehicleId, setVehicleId] = useState("");
  const [status, setStatus] = useState<BookingStatus | "">("");

  const [period, setPeriod] = useState<DatePeriod>("ALL");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [error, setError] = useState("");

  const historyRequestId = useRef(0);

  const dateRange = useMemo(
    () => getDateRange(period, customStart, customEnd),
    [period, customStart, customEnd],
  );

  const loadHistory = useCallback(
    async (page = 1) => {
      const requestId = ++historyRequestId.current;

      if (period === "CUSTOM" && (!customStart || !customEnd)) {
        setBookings([]);
        setPagination(emptyPagination);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const result = await bookingService.getHistory({
          page,
          limit: 20,
          vehicleId: vehicleId || undefined,
          status: status || undefined,
          ...dateRange,
        });

        if (requestId !== historyRequestId.current) {
          return;
        }

        setBookings(result.bookings);
        setPagination(result.pagination);
      } catch (err) {
        if (requestId === historyRequestId.current) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (requestId === historyRequestId.current) {
          setLoading(false);
        }
      }
    },
    [
      vehicleId,
      status,
      period,
      customStart,
      customEnd,
      dateRange,
    ],
  );

  // Load available vehicles for the vehicle filter.
  useEffect(() => {
    let active = true;

    vehicleService
      .getAll()
      .then((result) => {
        if (active) {
          setVehicles(result);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(getErrorMessage(err));
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Load booking history whenever the filters change.
  useEffect(() => {
    let active = true;
    const requestId = ++historyRequestId.current;

    if (period === "CUSTOM" && (!customStart || !customEnd)) {
      Promise.resolve().then(() => {
        if (active) {
          setBookings([]);
          setPagination(emptyPagination);
          setLoading(false);
        }
      });

      return () => {
        active = false;
      };
    }

    Promise.resolve()
      .then(() => {
        if (!active) {
          return null;
        }

        setLoading(true);
        setError("");

        return bookingService.getHistory({
          page: 1,
          limit: 20,
          vehicleId: vehicleId || undefined,
          status: status || undefined,
          ...dateRange,
        });
      })
      .then((result) => {
        if (
          active &&
          result &&
          requestId === historyRequestId.current
        ) {
          setBookings(result.bookings);
          setPagination(result.pagination);
        }
      })
      .catch((err: unknown) => {
        if (active && requestId === historyRequestId.current) {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (active && requestId === historyRequestId.current) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [
    vehicleId,
    status,
    period,
    customStart,
    customEnd,
    dateRange,
  ]);

  const handleExport = async (format: ReportFormat) => {
    if (period === "CUSTOM" && (!customStart || !customEnd)) {
      setError(
        "Select both a start date and an end date before exporting.",
      );
      return;
    }

    setExporting(true);
    setError("");

    try {
      const params: BookingReportParams = {
        vehicleId: vehicleId || undefined,
        status: status
          ? (status as "REJECTED" | "CANCELLED" | "COMPLETED")
          : undefined,
        ...dateRange,
      };

      const report = await adminService.getBookingReport(params);

      if (report.bookings.length === 0) {
        setError(
          "There are no records matching the selected report filters.",
        );
        return;
      }

      const { exportBookingReport } = await import(
        "../utils/bookingReportExport"
      );

      await exportBookingReport(report, format);

      setShowExportDialog(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setExporting(false);
    }
  };

  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="dashboard-eyebrow">
            RECORDS AND REPORTS
          </span>

          <h1>Booking History</h1>

          <p>
            Review completed trips, employee details, vehicle usage and
            recorded mileage.
          </p>
        </div>

        <div className="table-actions">
          <button
            type="button"
            className="button-secondary"
            onClick={() => void loadHistory(pagination.page)}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            type="button"
            className="button-primary"
            onClick={() => setShowExportDialog(true)}
            disabled={loading || pagination.total === 0}
          >
            <Printer size={17} />
            Print Reports
          </button>
        </div>
      </div>

      <div className="management-panel">
        <div className="panel-toolbar history-toolbar">
          <div>
            <h2>Booking records</h2>
            <p>{pagination.total} record(s) found</p>
          </div>

          <div className="history-filters">
            <label className="search-field">
              <Search size={17} />

              <select
                value={vehicleId}
                onChange={(event) => setVehicleId(event.target.value)}
                aria-label="Filter by vehicle"
              >
                <option value="">All vehicles</option>

                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.registrationNumber} — {vehicle.make}{" "}
                    {vehicle.model}
                  </option>
                ))}
              </select>
            </label>

            <select
              className="filter-select"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as BookingStatus | "")
              }
              aria-label="Filter by booking status"
            >
              <option value="">All processed statuses</option>
              <option value="REJECTED">Rejected</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="COMPLETED">Completed</option>
            </select>

            <select
              className="filter-select"
              value={period}
              onChange={(event) =>
                setPeriod(event.target.value as DatePeriod)
              }
              aria-label="Filter by date period"
            >
              <option value="ALL">All dates</option>
              <option value="DAILY">Today</option>
              <option value="WEEKLY">This week</option>
              <option value="MONTHLY">This month</option>
              <option value="CUSTOM">Custom date range</option>
            </select>
          </div>
        </div>

        {period === "CUSTOM" && (
          <div className="history-filters">
            <label>
              <span>Start date</span>

              <input
                type="date"
                value={customStart}
                onChange={(event) =>
                  setCustomStart(event.target.value)
                }
              />
            </label>

            <label>
              <span>End date</span>

              <input
                type="date"
                min={customStart || undefined}
                value={customEnd}
                onChange={(event) =>
                  setCustomEnd(event.target.value)
                }
              />
            </label>
          </div>
        )}

        {error && <div className="form-error">{error}</div>}

        {loading ? (
          <div className="table-loading">
            Loading booking history...
          </div>
        ) : (
          <>
            <BookingTable bookings={bookings} />

            {pagination.totalPages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  className="button-secondary"
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    void loadHistory(pagination.page - 1)
                  }
                >
                  Previous
                </button>

                <span>
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  className="button-secondary"
                  disabled={
                    pagination.page >= pagination.totalPages
                  }
                  onClick={() =>
                    void loadHistory(pagination.page + 1)
                  }
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {showExportDialog && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !exporting
            ) {
              setShowExportDialog(false);
            }
          }}
        >
          <div
            className="modal-panel report-export-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-export-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="report-export-title">
                  Export booking report
                </h2>

                <p>
                  Export all {pagination.total} matching record(s),
                  not just the current page.
                </p>
              </div>

              <button
                type="button"
                className="button-icon"
                aria-label="Close export dialog"
                disabled={exporting}
                onClick={() => setShowExportDialog(false)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="report-export-options">
              <button
                type="button"
                className="report-format-option"
                disabled={exporting}
                onClick={() => void handleExport("PDF")}
              >
                <FileText size={25} />

                <span>
                  <strong>PDF document</strong>
                  <small>Print-ready report</small>
                </span>
              </button>

              <button
                type="button"
                className="report-format-option"
                disabled={exporting}
                onClick={() => void handleExport("WORD")}
              >
                <FileType size={25} />

                <span>
                  <strong>Word document</strong>
                  <small>Editable report document</small>
                </span>
              </button>

              <button
                type="button"
                className="report-format-option"
                disabled={exporting}
                onClick={() => void handleExport("EXCEL")}
              >
                <FileSpreadsheet size={25} />

                <span>
                  <strong>Excel workbook</strong>
                  <small>
                    Summary, vehicle usage and trip records
                  </small>
                </span>
              </button>
            </div>

            {exporting && (
              <p className="table-loading">
                Generating report...
              </p>
            )}

            <div className="modal-footer">
              <button
                type="button"
                className="button-secondary"
                disabled={exporting}
                onClick={() => setShowExportDialog(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
