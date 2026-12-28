// frontend/src/features/admin/pages/EmployeeManagementPage.tsx
import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";

import {
  Check,
  ChevronLeft,
  ChevronRight,
  Edit,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from "lucide-react";

import { adminService } from "../services/admin.service";
import CreateEmployeeModal from "../components/CreateEmployeeModal";
import { DEPARTMENTS } from "../../../shared/constants/departments";

import type {
  Employee,
  EmployeeAccountStatus,
  UpdateEmployeeData,
} from "../../../shared/types/employee";

import "../styles/EmployeeManagementPage.css";

type StatusFilter =
  | "ALL"
  | EmployeeAccountStatus;

type ActiveFilter =
  | "ALL"
  | "ACTIVE"
  | "INACTIVE";

const PAGE_SIZE = 10;

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getErrorMessage(error: unknown): string {
  const apiError = error as {
    response?: {
      data?: {
        message?: string;
      };
    };
  };

  return (
    apiError.response?.data?.message ||
    "Something went wrong. Please try again."
  );
}

function StatusBadge({
  status,
}: {
  status: EmployeeAccountStatus;
}) {
  return (
    <span className={`employee-status status-${status.toLowerCase()}`}>
      {status}
    </span>
  );
}

function ActiveBadge({
  isActive,
}: {
  isActive: boolean;
}) {
  return (
    <span
      className={`employee-status ${
        isActive ? "status-active" : "status-inactive"
      }`}
    >
      {isActive ? "Active" : "Deactivated"}
    </span>
  );
}

export default function EmployeeManagementPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [activeFilter, setActiveFilter] =
    useState<ActiveFilter>("ALL");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEmployees, setTotalEmployees] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [creating, setCreating] = useState(false);

  const [selectedEmployee, setSelectedEmployee] =
    useState<Employee | null>(null);

  const [form, setForm] = useState<UpdateEmployeeData>({
    name: "",
    email: "",
    phone: "",
  });

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await adminService.getEmployees({
        search: search.trim() || undefined,

        accountStatus:
          statusFilter === "ALL"
            ? undefined
            : statusFilter,

        isActive:
          activeFilter === "ALL"
            ? undefined
            : activeFilter === "ACTIVE",

        page,
        limit: PAGE_SIZE,
      });

      setEmployees(result.data);
      setTotalEmployees(result.pagination.total);
      setTotalPages(Math.max(1, result.pagination.totalPages));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, activeFilter, page]);

  useEffect(() => {
  let active = true;

  Promise.resolve()
    .then(() => {
      if (active) {
        setLoading(true);
        setError("");
      }

      return adminService.getEmployees({
        search: search.trim() || undefined,
        accountStatus:
          statusFilter === "ALL" ? undefined : statusFilter,
        isActive:
          activeFilter === "ALL"
            ? undefined
            : activeFilter === "ACTIVE",
        page,
        limit: PAGE_SIZE,
      });
    })
    .then((result) => {
      if (!active) return;

      setEmployees(result.data);
      setTotalEmployees(result.pagination.total);
      setTotalPages(Math.max(1, result.pagination.totalPages));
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
}, [search, statusFilter, activeFilter, page]);

  function openEditModal(employee: Employee) {
    setSelectedEmployee(employee);

    setForm({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      department: DEPARTMENTS.find((item) => item === employee.department),
    });

    setError("");
    setSuccess("");
  }

  function closeEditModal() {
    if (saving) return;

    setSelectedEmployee(null);

    setForm({
      name: "",
      email: "",
      phone: "",
    });
  }

  function updateForm(
    field: keyof UpdateEmployeeData,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSaveEmployee(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!selectedEmployee) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await adminService.updateEmployee(
        selectedEmployee.id,
        {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          department: form.department || undefined,
        },
      );

      setSelectedEmployee(null);
      setSuccess("Employee details updated successfully.");

      await loadEmployees();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleApproval(
    employee: Employee,
    accountStatus: "APPROVED" | "REJECTED",
  ) {
    const action =
      accountStatus === "APPROVED"
        ? "approve"
        : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${employee.name}'s account?`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await adminService.updateApproval(
        employee.id,
        accountStatus,
      );

      setSuccess(
        accountStatus === "APPROVED"
          ? `${employee.name}'s account has been approved.`
          : `${employee.name}'s account has been rejected.`,
      );

      await loadEmployees();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleActiveStatus(employee: Employee) {
    const nextStatus = !employee.isActive;

    const action = nextStatus
      ? "reactivate"
      : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${employee.name}'s account?`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await adminService.updateActiveStatus(
        employee.id,
        nextStatus,
      );

      setSuccess(
        nextStatus
          ? `${employee.name}'s account has been reactivated.`
          : `${employee.name}'s account has been deactivated.`,
      );

      await loadEmployees();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleStatusChange(value: StatusFilter) {
    setStatusFilter(value);
    setPage(1);
  }

  function handleActiveChange(value: ActiveFilter) {
    setActiveFilter(value);
    setPage(1);
  }

  return (
    <div className="employee-management-page">
      <section className="employee-page-heading">
        <div>
          <span className="employee-eyebrow">
            ADMINISTRATION
          </span>

          <h1>Employee Accounts</h1>

          <p>
            Review registrations, approve employees and manage
            existing employee accounts.
          </p>
        </div>

        <div className="employee-heading-actions">
          <button
            type="button"
            className="employee-create-button"
            onClick={() => {
              setSuccess("");
              setCreating(true);
            }}
          >
            <UserPlus size={17} />
            Create employee
          </button>

          <button
            type="button"
            className="employee-refresh-button"
            onClick={() => void loadEmployees()}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>
      </section>

      <section className="employee-summary">
        <div className="employee-summary-card">
          <UsersIcon />
          <div>
            <span>Total employees</span>
            <strong>{totalEmployees}</strong>
          </div>
        </div>

        <div className="employee-summary-card">
          <ShieldCheck size={22} />
          <div>
            <span>Current page</span>
            <strong>{employees.length}</strong>
          </div>
        </div>
      </section>

      {error && !selectedEmployee && (
        <div className="employee-alert employee-alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="employee-alert employee-alert-success">
          {success}
        </div>
      )}

      <section className="employee-table-card">
        <div className="employee-table-heading">
          <div>
            <h2>Employee directory</h2>
            <p>Search and manage registered employees.</p>
          </div>
        </div>

        <div className="employee-filters">
          <div className="employee-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search name, email or phone..."
              value={search}
              onChange={(event) =>
                handleSearchChange(event.target.value)
              }
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              handleStatusChange(
                event.target.value as StatusFilter,
              )
            }
            aria-label="Filter by approval status"
          >
            <option value="ALL">All approval statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            value={activeFilter}
            onChange={(event) =>
              handleActiveChange(
                event.target.value as ActiveFilter,
              )
            }
            aria-label="Filter by account activity"
          >
            <option value="ALL">All account states</option>
            <option value="ACTIVE">Active accounts</option>
            <option value="INACTIVE">Deactivated accounts</option>
          </select>
        </div>

        <div className="employee-table-wrapper">
          <table className="employee-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Contact</th>
                <th>Department</th>
                <th>Registered</th>
                <th>Approval</th>
                <th>Account</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="employee-table-message">
                    Loading employee accounts...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="employee-table-message">
                    No employee accounts found.
                  </td>
                </tr>
              ) : (
                employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      <div className="employee-identity">
                        <div className="employee-avatar">
                          {employee.name
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>{employee.name}</strong>
                          <span>{employee.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{employee.phone}</td>

                    <td>{employee.department ?? "Not set"}</td>

                    <td>{formatDate(employee.createdAt)}</td>

                    <td>
                      <StatusBadge
                        status={employee.accountStatus}
                      />
                    </td>

                    <td>
                      <ActiveBadge
                        isActive={employee.isActive}
                      />
                    </td>

                    <td>
                      <div className="employee-actions">
                        <button
                          type="button"
                          className="employee-action-button action-edit"
                          title="Edit employee"
                          onClick={() => openEditModal(employee)}
                        >
                          <Edit size={16} />
                        </button>

                        {employee.accountStatus === "PENDING" && (
                          <>
                            <button
                              type="button"
                              className="employee-action-button action-approve"
                              title="Approve employee"
                              onClick={() =>
                                void handleApproval(
                                  employee,
                                  "APPROVED",
                                )
                              }
                            >
                              <Check size={17} />
                            </button>

                            <button
                              type="button"
                              className="employee-action-button action-reject"
                              title="Reject employee"
                              onClick={() =>
                                void handleApproval(
                                  employee,
                                  "REJECTED",
                                )
                              }
                            >
                              <X size={17} />
                            </button>
                          </>
                        )}

                        {employee.accountStatus === "APPROVED" && (
                          <button
                            type="button"
                            className={`employee-action-button ${
                              employee.isActive
                                ? "action-reject"
                                : "action-approve"
                            }`}
                            title={
                              employee.isActive
                                ? "Deactivate employee"
                                : "Reactivate employee"
                            }
                            onClick={() =>
                              void handleActiveStatus(employee)
                            }
                          >
                            {employee.isActive ? (
                              <UserX size={17} />
                            ) : (
                              <UserCheck size={17} />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="employee-pagination">
          <span>
            Page {page} of {totalPages}
          </span>

          <div>
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {creating && (
        <CreateEmployeeModal
          onClose={() => setCreating(false)}
          onCreated={(name) => {
            setCreating(false);
            setSuccess(`Account created for ${name}.`);
            void loadEmployees();
          }}
        />
      )}

      {selectedEmployee && (
        <div
          className="employee-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditModal();
            }
          }}
        >
          <section
            className="employee-edit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="employee-edit-title"
          >
            <div className="employee-modal-heading">
              <div>
                <span>EMPLOYEE MANAGEMENT</span>
                <h2 id="employee-edit-title">
                  Edit employee details
                </h2>
                <p>
                  Update the employee's contact information.
                </p>
              </div>

              <button
                type="button"
                className="employee-modal-close"
                onClick={closeEditModal}
                disabled={saving}
                aria-label="Close edit dialog"
              >
                <X size={21} />
              </button>
            </div>

            {error && (
              <div className="employee-alert employee-alert-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSaveEmployee}>
              <label>
                Full name

                <input
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    updateForm("name", event.target.value)
                  }
                  minLength={2}
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Email address

                <input
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    updateForm("email", event.target.value)
                  }
                  required
                />
              </label>

              <label>
                Phone number

                <input
                  type="tel"
                  value={form.phone}
                  onChange={(event) =>
                    updateForm("phone", event.target.value)
                  }
                  minLength={7}
                  maxLength={20}
                  required
                />
              </label>

              <label>
                Department

                <select
                  value={form.department ?? ""}
                  onChange={(event) =>
                    updateForm("department", event.target.value)
                  }
                >
                  <option value="" disabled>
                    Not set
                  </option>
                  {DEPARTMENTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <div className="employee-modal-actions">
                <button
                  type="button"
                  className="employee-cancel-button"
                  onClick={closeEditModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="employee-save-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function UsersIcon() {
  return <UserCheck size={22} />;
}