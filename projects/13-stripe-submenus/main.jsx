import React from "react";
import { createRoot } from "react-dom/client";
import "../../13-stripe-submenus/final/src/index.css";
import App from "../../13-stripe-submenus/final/src/App";
import { AppProvider } from "../../13-stripe-submenus/final/src/context";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>
);
