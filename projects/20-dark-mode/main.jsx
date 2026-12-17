import React from "react";
import { createRoot } from "react-dom/client";
import "../../20-dark-mode/final/src/index.css";
import App from "../../20-dark-mode/final/src/App";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
