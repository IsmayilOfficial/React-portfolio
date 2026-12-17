import React from "react";
import { createRoot } from "react-dom/client";
import "../../17-random-person/final/src/index.css";
import App from "../../17-random-person/final/src/App";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
