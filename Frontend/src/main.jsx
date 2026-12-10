// App entry point: connects React to index.html and wraps the app in auth and routing providers.
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import { UserProvider } from "./context/UserContext.jsx";
import { RiderProvider } from "./context/RiderContext.jsx";

// UserProvider and RiderProvider keep signed-in profile data available on every page.
createRoot(document.getElementById("root")).render(
  <UserProvider>
    <RiderProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </RiderProvider>
  </UserProvider>
);
