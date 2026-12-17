import React from "react";
import { createRoot } from "react-dom/client";
import "../../22-hacker-news/final/src/index.css";
import App from "../../22-hacker-news/final/src/App";
import { AppProvider } from "../../22-hacker-news/final/src/context";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>
);
