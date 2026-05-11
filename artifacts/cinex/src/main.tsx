import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { setBaseUrl } from "@workspace/api-client-react";

document.documentElement.classList.add("dark");

if (import.meta.env.VITE_API_HOST) {
  setBaseUrl(import.meta.env.VITE_API_HOST as string);
}

createRoot(document.getElementById("root")!).render(<App />);
