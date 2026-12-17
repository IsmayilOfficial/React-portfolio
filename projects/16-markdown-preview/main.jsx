import React from "react";
import { createRoot } from "react-dom/client";
import "../../16-markdown-preview/final/src/index.css";
import App from "../../16-markdown-preview/final/src/App";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
