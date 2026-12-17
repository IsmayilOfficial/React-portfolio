import React from "react";
import { createRoot } from "react-dom/client";
import "../../12-sidebar-modal/final/src/index.css";
import App from "../../12-sidebar-modal/final/src/App";
import { AppProvider } from "../../12-sidebar-modal/final/src/context";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>
);
