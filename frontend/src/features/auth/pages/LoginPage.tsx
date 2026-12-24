// frontend/src/features/auth/pages/LoginPage.tsx
import { useState, type FormEvent } from "react";

import { Navigate, useNavigate } from "react-router-dom";

import {
  CarFront,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  User,
  Phone,
  Building2,
} from "lucide-react";

import { AxiosError } from "axios";

import { DEPARTMENTS } from "../../../shared/constants/departments";
import { useAuth } from "../../../shared/contexts/useAuth";

export default function LoginPage() {
  const { user, login, register } = useAuth();

  const navigate = useNavigate();

  const [mode, setMode] = useState<"login" | "register">("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return (
      <Navigate
        to={user.role === "ADMIN" ? "/admin" : "/employee"}
        replace
      />
    );
  }

  function getErrorMessage(err: unknown, fallback: string): string {
    if (err instanceof AxiosError) {
      return err.response?.data?.message || fallback;
    }

    return fallback;
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      const authenticatedUser = await login({
        email,
        password,
      });

      navigate(
        authenticatedUser.role === "ADMIN"
          ? "/admin"
          : "/employee",
        { replace: true },
      );
    } catch (err: unknown) {
      setError(
        getErrorMessage(
          err,
          "Unable to sign in. Please try again.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegistration(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    if (password.length < 8 || password.length > 50) {
      setError(
        "Your password must contain between 8 and 50 characters.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const message = await register({
        name,
        email,
        phone,
        department,
        password,
        confirmPassword,
      });

      setSuccess(message);

      setName("");
      setEmail("");
      setPhone("");
      setDepartment("");
      setPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      setError(
        getErrorMessage(
          err,
          "Unable to create your account. Please try again.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setError("");
    setSuccess("");
    setShowPassword(false);
  }

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <div className="brand-logo">
          <CarFront size={32} />
          <span>CarBooking</span>
        </div>

        <div className="brand-content">
          <span className="eyebrow">
            COMPANY TRANSPORT MANAGEMENT
          </span>

          <h1>
            Every journey starts with a better booking.
          </h1>

          <p>
            A central place to manage company vehicles, employee
            transport requests and journey approvals.
          </p>
        </div>

        <div className="brand-footer">
          Company Vehicle Management System
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-form-container">
          <div className="mobile-brand">
            <CarFront size={30} />
            <strong>CarBooking</strong>
          </div>

          {mode === "login" ? (
            <>
              <span className="form-eyebrow">WELCOME BACK</span>

              <h2>Sign in to your account</h2>

              <p className="form-description">
                Enter your company account details to continue.
              </p>

              <form onSubmit={handleLogin}>
                <label htmlFor="login-email">
                  Email address
                </label>

                <div className="input-wrapper">
                  <Mail size={18} />

                  <input
                    id="login-email"
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>

                <label htmlFor="login-password">
                  Password
                </label>

                <div className="input-wrapper">
                  <LockKeyhole size={18} />

                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {error && (
                  <div className="login-error" role="alert">
                    {error}
                  </div>
                )}

                <button
                  className="login-button"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? "Signing in..." : "Sign in"}
                </button>
              </form>

              <div className="login-security">
                <LockKeyhole size={15} />
                Secure company account access
              </div>

              <p className="login-bottom">
                Don't have an employee account?{" "}

                <button
                  type="button"
                  className="auth-switch-button"
                  onClick={() => switchMode("register")}
                >
                  Create an account
                </button>
              </p>
            </>
          ) : (
            <>
              <span className="form-eyebrow">
                EMPLOYEE REGISTRATION
              </span>

              <h2>Create your account</h2>

              <p className="form-description">
                Register with your company details. Your account will
                require administrator approval before you can sign in.
              </p>

              {success ? (
                <div className="registration-success" role="status">
                  <div className="registration-success-icon">
                    <LockKeyhole size={25} />
                  </div>

                  <h3>Registration submitted</h3>

                  <p>{success}</p>

                  <p>
                    You can sign in once the administrator approves
                    your account.
                  </p>

                  <button
                    type="button"
                    className="login-button"
                    onClick={() => switchMode("login")}
                  >
                    Return to sign in
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRegistration}>
                  <label htmlFor="register-name">
                    Full name
                  </label>

                  <div className="input-wrapper">
                    <User size={18} />

                    <input
                      id="register-name"
                      type="text"
                      placeholder="Your full name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      autoComplete="name"
                      minLength={2}
                      maxLength={100}
                      required
                    />
                  </div>

                  <label htmlFor="register-email">
                    Email address
                  </label>

                  <div className="input-wrapper">
                    <Mail size={18} />

                    <input
                      id="register-email"
                      type="email"
                      placeholder="name@company.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      autoComplete="email"
                      required
                    />
                  </div>

                  <label htmlFor="register-phone">
                    Phone number
                  </label>

                  <div className="input-wrapper">
                    <Phone size={18} />

                    <input
                      id="register-phone"
                      type="tel"
                      placeholder="+260 97X XXX XXX"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      autoComplete="tel"
                      minLength={7}
                      maxLength={20}
                      required
                    />
                  </div>

                  <label htmlFor="register-department">
                    Department
                  </label>

                  <div className="input-wrapper">
                    <Building2 size={18} />

                    <select
                      id="register-department"
                      value={department}
                      onChange={(event) => setDepartment(event.target.value)}
                      required
                    >
                      <option value="" disabled>
                        Select your department
                      </option>
                      {DEPARTMENTS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label htmlFor="register-password">
                    Password
                  </label>

                  <div className="input-wrapper">
                    <LockKeyhole size={18} />

                    <input
                      id="register-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="8 to 50 characters"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={50}
                      required
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  <label htmlFor="confirm-password">
                    Confirm password
                  </label>

                  <div className="input-wrapper">
                    <LockKeyhole size={18} />

                    <input
                      id="confirm-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password again"
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      autoComplete="new-password"
                      maxLength={50}
                      required
                    />
                  </div>

                  {error && (
                    <div className="login-error" role="alert">
                      {error}
                    </div>
                  )}

                  <button
                    className="login-button"
                    type="submit"
                    disabled={submitting}
                  >
                    {submitting ? "Creating account..." : "Create account"}
                  </button>
                </form>
              )}

              {!success && (
                <div className="registration-notice">
                  <LockKeyhole size={15} />

                  Your account will remain pending until approved by
                  an administrator.
                </div>
              )}

              <p className="login-bottom">
                Already have an account?{" "}

                <button
                  type="button"
                  className="auth-switch-button"
                  onClick={() => switchMode("login")}
                >
                  Sign in
                </button>
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
