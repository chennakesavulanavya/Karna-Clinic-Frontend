import React from "react";
import ReactDOM from "react-dom/client";
import { initializeAnalytics } from "./utils/analytics";

import App from "./App";
import "./index.css";

import { ThemeProvider } from "@/components/common/theme-provider";

import { AppointmentProvider } from "@/context/AppointmentContext";
initializeAnalytics();
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <AppointmentProvider>
        <App />
      </AppointmentProvider>
    </ThemeProvider>
  </React.StrictMode>
);