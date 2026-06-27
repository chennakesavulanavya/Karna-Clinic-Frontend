import React from "react";
import ReactDOM from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";

import App from "./App";
import "./index.css";

import { ThemeProvider } from "@/components/common/theme-provider";
import { AppointmentProvider } from "@/context/AppointmentContext";

import { initializeAnalytics } from "./utils/analytics";

// Initialize Google Analytics
initializeAnalytics();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HelmetProvider>
      <ThemeProvider>
        <AppointmentProvider>
          <App />
        </AppointmentProvider>
      </ThemeProvider>
    </HelmetProvider>
  </React.StrictMode>
);