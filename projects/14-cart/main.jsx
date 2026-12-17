import React from "react";
import { createRoot } from "react-dom/client";
import "../../14-cart/final/src/index.css";
import App from "../../14-cart/final/src/App";
import { AppProvider } from "../../14-cart/final/src/context";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>
);
