// frontend/src/main.tsx
import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App.tsx";

// Foundation
import "./styles/base/variables.css";
import "./styles/base/base.css";

// Shared application styles
import "./index.css";

// Feature styles
import "./App.css";

// Employee feature styles
import "./features/employee/styles/employee.css";

// admin feature styles
import "./features/admin/styles/BookingHistoryPage.css";

// Layout
import "./styles/layout/dashboard-layout.css";

// Responsive overrides
import "./styles/responsive/admin-responsive.css";
import "./styles/responsive/employee-responsive.css";

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);