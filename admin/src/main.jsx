import { createRoot } from "react-dom/client";
import App from "./App";
import { initTheme } from "./theme";
import { startUrlMask } from "./urlMask";
import "./admin.css";
import "./hr.css";
import "./account.css";

initTheme();
startUrlMask(); // must run before the router reads the address

createRoot(document.getElementById("root")).render(<App />);
