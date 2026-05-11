import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { setBaseUrl } from "@workspace/api-client-react";

document.documentElement.classList.add("dark");

// Configure API client to point to backend server
const apiHost = import.meta.env.VITE_API_HOST || `http://localhost:8080`;
setBaseUrl(apiHost);

createRoot(document.getElementById("root")!).render(<App />);
