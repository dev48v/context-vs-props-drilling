import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// No StrictMode: we count real renders; StrictMode double-invokes them in dev.
createRoot(document.getElementById("root")!).render(<App />);
