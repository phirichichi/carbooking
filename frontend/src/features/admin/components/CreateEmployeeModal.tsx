import { useState, type FormEvent } from "react";
import { X } from "lucide-react";

import { adminService } from "../services/admin.service";
import { DEPARTMENTS } from "../../../shared/constants/departments";
import type { CreateEmployeeData } from "../../../shared/types/employee";

interface CreateEmployeeModalProps {
  onClose: () => void;
  onCreated: (name: string) => void;
}

const EMPTY: CreateEmployeeData = {
  name: "",
  email: "",
  phone: "",
  department: "",
  password: "",
};

const FIELDS = [
  { key: "name", label: "Full name", type: "text", min: 2, max: 100 },
  { key: "email", label: "Email address", type: "email", min: 5, max: 150 },
  { key: "phone", label: "Phone number", type: "tel", min: 7, max: 20 },
  { key: "password", label: "Temporary password (8 to 50 characters)", type: "password", min: 8, max: 50 },
] as const;

export default function CreateEmployeeModal({
  onClose,
  onCreated,
}: CreateEmployeeModalProps) {
  const [form, setForm] = useState<CreateEmployeeData>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function update(key: keyof CreateEmployeeData, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const employee = await adminService.createEmployee(form);
      onCreated(employee.name);
    } catch (err) {
      const apiError = err as { response?: { data?: { message?: string } } };
      setError(
        apiError.response?.data?.message ??
          "Unable to create the account. Please try again.",
      );
      setSaving(false);
    }
  }

  return (
    <div className="employee-modal-backdrop">
      <section
        className="employee-edit-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-employee-title"
      >
        <div className="employee-modal-heading">
          <div>
            <span>NEW ACCOUNT</span>
            <h2 id="create-employee-title">Create employee account</h2>
            <p>The account is approved immediately.</p>
          </div>

          <button
            type="button"
            className="employee-modal-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="employee-alert employee-alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {FIELDS.map((field) => (
            <label key={field.key}>
              {field.label}
              <input
                type={field.type}
                value={form[field.key]}
                onChange={(event) => update(field.key, event.target.value)}
                minLength={field.min}
                maxLength={field.max}
                autoComplete={field.key === "password" ? "new-password" : "off"}
                required
              />
            </label>
          ))}

          <label>
            Department
            <select
              value={form.department}
              onChange={(event) => update("department", event.target.value)}
              required
            >
              <option value="" disabled>
                Select a department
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
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="employee-save-button" disabled={saving}>
              {saving ? "Creating..." : "Create account"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
