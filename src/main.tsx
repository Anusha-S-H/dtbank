import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Swallow noisy errors from external content-menu scripts that might run on the page.
if (typeof window !== "undefined") {
  window.addEventListener("error", (event: ErrorEvent) => {
    const message = event.message?.toLowerCase() || "";
    const file = event.filename?.toLowerCase() || "";
    const isContentMenuNullContains =
      message.includes("contains") &&
      (file.includes("content-menu") || message.includes("content-menu"));

    if (isContentMenuNullContains) {
      event.preventDefault();
    }
  });
}

createRoot(document.getElementById("root")!).render(<App />);
