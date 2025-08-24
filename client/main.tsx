import "./global.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ErrorBoundary } from "./components/ErrorBoundary";
import App from "./App";

// Ensure we only create root once
const container = document.getElementById("root");
if (!container) {
  throw new Error("Root element not found");
}

// Check if root already exists to prevent double initialization
let root: ReturnType<typeof createRoot>;

if (!(container as any)._reactRootContainer) {
  root = createRoot(container);
  (container as any)._reactRootContainer = root;
} else {
  root = (container as any)._reactRootContainer;
}

root.render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
