import React from "react";
import { createRoot } from "react-dom/client";
import "../../9-color-generator/final/src/index.css";
import App from "../../9-color-generator/final/src/App";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
