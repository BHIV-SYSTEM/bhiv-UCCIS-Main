
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

// Import the central routing configuration
import AppRoutes from "./app/routes";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error('Root element "root" was not found in public/index.html');
}

const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </React.StrictMode>
);
