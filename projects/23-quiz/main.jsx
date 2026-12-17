import React from "react";
import { createRoot } from "react-dom/client";
import "../../23-quiz/final/src/index.css";
import App from "../../23-quiz/final/src/App";
import { AppProvider } from "../../23-quiz/final/src/context";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>
);
