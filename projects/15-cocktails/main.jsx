import React from "react";
import { createRoot } from "react-dom/client";
import "../../15-cocktails/final/src/index.css";
import App from "../../15-cocktails/final/src/App";
import { AppProvider } from "../../15-cocktails/final/src/context";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>
);
