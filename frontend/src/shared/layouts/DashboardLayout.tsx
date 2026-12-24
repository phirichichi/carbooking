
import { useEffect, useState } from "react";

import {
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import {
  CalendarDays,
  CarFront,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  Users,
  X,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { useAuth } from "../contexts/useAuth";
import type { UserRole } from "../types/auth";

interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

interface DashboardLayoutProps {
  role: UserRole;
}

const MOBILE_BREAKPOINT = 850;

const navigation: Record<UserRole, NavigationItem[]> = {
  ADMIN: [
    {
      label: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
    },
    {
      label: "Employee Accounts",
      path: "/admin/employees",
      icon: Users,
    },
    {
      label: "Vehicle Management",
      path: "/admin/vehicles",
      icon: CarFront,
    },
    {
      label: "Booking Requests",
      path: "/admin/requests",
      icon: ClipboardList,
    },
    {
      label: "Booking History",
      path: "/admin/history",
      icon: CalendarDays,
    },
  ],

  EMPLOYEE: [
    {
      label: "Dashboard",
      path: "/employee",
      icon: LayoutDashboard,
    },
    {
      label: "Request a Vehicle",
      path: "/employee/request",
      icon: CarFront,
    },
    {
      label: "My Bookings",
      path: "/employee/bookings",
      icon: CalendarDays,
    },
    {
      label: "My Profile",
      path: "/employee/profile",
      icon: UserRound,
    },
  ],
};

export default function DashboardLayout({
  role,
}: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [isMobile, setIsMobile] = useState(
    () => window.innerWidth <= MOBILE_BREAKPOINT,
  );

  const isAdmin = role === "ADMIN";

  // Track viewport changes without changing dashboard positioning.
  useEffect(() => {
    function handleResize() {
      const mobile = window.innerWidth <= MOBILE_BREAKPOINT;

      setIsMobile(mobile);
      setSidebarOpen(false);
    }

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Close the sidebar using Escape.
  useEffect(() => {
    if (!sidebarOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen]);

  function closeSidebar() {
    setSidebarOpen(false);
  }

  function handleSidebarToggle() {
    setSidebarOpen((open) => !open);
  }

  function handleLogout() {
    closeSidebar();
    logout();

    navigate("/login", {
      replace: true,
    });
  }

  const sidebarClasses = [
    "dashboard-sidebar",
    sidebarOpen ? "sidebar-open" : "sidebar-closed",
    isMobile ? "sidebar-mobile" : "sidebar-desktop",
  ].join(" ");

  const userInitial =
    user?.name?.charAt(0).toUpperCase() ?? "U";

  return (
    <div className="dashboard-shell">
      {/* Overlay backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={closeSidebar}
        />
      )}

      {/* Fixed sidebar drawer */}
      <aside
        id="dashboard-sidebar"
        className={sidebarClasses}
        aria-hidden={!sidebarOpen}
      >
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <CarFront size={25} />
          </div>

          <div className="sidebar-brand-text">
            <strong>CarBooking</strong>
            <span>Transport Management</span>
          </div>

          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
            tabIndex={sidebarOpen ? 0 : -1}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section-label">
          WORKSPACE
        </div>

        <nav
          className="sidebar-navigation"
          aria-label="Dashboard navigation"
        >
          {navigation[role].map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={
                  item.path === "/admin" ||
                  item.path === "/employee"
                }
                className={({ isActive }) =>
                  `sidebar-link${isActive ? " active" : ""}`
                }
                onClick={closeSidebar}
                tabIndex={sidebarOpen ? 0 : -1}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {userInitial}
            </div>

            <div className="sidebar-user-details">
              <strong>{user?.name}</strong>

              <span>
                {isAdmin ? "Administrator" : "Employee"}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
            tabIndex={sidebarOpen ? 0 : -1}
          >
            <LogOut size={19} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main dashboard - never moves when drawer opens */}
      <div className="dashboard-main">
        <div className="dashboard-topbar">
          <button
            type="button"
            className="sidebar-toggle"
            onClick={handleSidebarToggle}
            aria-label={
              sidebarOpen
                ? "Close navigation"
                : "Open navigation"
            }
            aria-expanded={sidebarOpen}
            aria-controls="dashboard-sidebar"
          >
            {sidebarOpen ? (
              <X size={22} />
            ) : (
              <Menu size={22} />
            )}
          </button>

          <div className="topbar-context">
            <span>
              {isAdmin ? "ADMINISTRATION" : "EMPLOYEE PORTAL"}
            </span>

            <strong>
              {isAdmin ? "Company Management" : "My Workspace"}
            </strong>
          </div>

          <div className="topbar-user">
            <div className="topbar-user-avatar">
              {userInitial}
            </div>

            <span>{user?.name}</span>
          </div>
        </div>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
