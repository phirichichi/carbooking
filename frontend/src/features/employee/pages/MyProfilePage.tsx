// frontend/src/features/employee/pages/MyProfilePage.tsx
import { useEffect, useState } from "react";
import { LockKeyhole, Save, UserRound } from "lucide-react";

import { employeeService } from "../services/employee.service";
import type { EmployeeProfile } from "../types/employee";

import "../styles/employee.css";

export default function MyProfilePage() {
  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await employeeService.getProfile();
        setProfile(data);
        setName(data.name);
        setEmail(data.email);
        setPhone(data.phone);
      } catch {
        setError("Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    }

    void loadProfile();
  }, []);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const updated = await employeeService.updateProfile({
        name,
        phone,
      });

      setProfile(updated);
      setMessage("Your profile has been updated.");
    } catch {
      setError("Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  }

  async function savePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      setSaving(false);
      return;
    }

    try {
      await employeeService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage("Your password has been changed.");
    } catch {
      setError("Unable to change password. Check your current password.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="dashboard-page">Loading profile...</div>;
  }

  return (
    <div className="dashboard-page employee-page">
      <header className="dashboard-page-heading">
        <div>
          <span className="dashboard-eyebrow">EMPLOYEE PORTAL</span>
          <h1>My Profile</h1>
          <p>View and manage your personal account information.</p>
        </div>
      </header>

      {message && <div className="employee-success-message">{message}</div>}
      {error && <div className="employee-form-error">{error}</div>}

      <section className="employee-profile-card">
        <div className="employee-profile-heading">
          <div className="employee-profile-avatar">
            {profile?.name.charAt(0).toUpperCase() ?? "U"}
          </div>
          <div>
            <h2>{profile?.name}</h2>
            <p>Employee account</p>
            <span className="employee-status status-approved">
              {profile?.accountStatus}
            </span>
          </div>
        </div>

        <form onSubmit={saveProfile} className="employee-settings-form">
          <h3><UserRound size={19} /> Personal information</h3>

          <label>
            Full name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <label>
            Email address
            <input
              required
              type="email"
              value={email}
              readOnly
              aria-describedby="email-locked-note"
            />
            <small id="email-locked-note">Your email address cannot be changed.</small>
          </label>

          <label>
            Department
            <input value={profile?.department ?? "Not set"} readOnly />
          </label>

          <label>
            Phone number
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>

          <button
            type="submit"
            className="employee-primary-button"
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </section>

      <section className="employee-profile-card employee-password-card">
        <form onSubmit={savePassword} className="employee-settings-form">
          <h3><LockKeyhole size={19} /> Password management</h3>

          <label>
            Current password
            <input
              required
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </label>

          <label>
            New password
            <input
              required
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </label>

          <label>
            Confirm new password
            <input
              required
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </label>

          <button
            type="submit"
            className="employee-primary-button"
            disabled={saving}
          >
            <LockKeyhole size={17} />
            {saving ? "Updating..." : "Change password"}
          </button>
        </form>
      </section>
    </div>
  );
}