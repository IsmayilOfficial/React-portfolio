import React from "react";
import { createRoot } from "react-dom/client";
import "../../1-birthday-reminder/final/src/index.css";
import App from "../../1-birthday-reminder/final/src/App";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
