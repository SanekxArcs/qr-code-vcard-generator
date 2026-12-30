import React from "react";
import { createRoot } from "react-dom/client";
import App from "./components/App";
import { initPwa } from "./pwa";
import "./index.css";

initPwa();

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
