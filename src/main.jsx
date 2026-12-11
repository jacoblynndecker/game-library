import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Auth0Provider } from "@auth0/auth0-react";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Auth0Provider
      domain="dev-h73sn0s20oko4zi0.us.auth0.com"
      clientId="tO8oTcuCMlvLsbY4WFTRGENDkoaAh6Xa"
      authorizationParams={{
        redirect_uri: window.location.origin,
        audience: "https://game-library-api",
      }}
    >
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Auth0Provider>
  </StrictMode>,
);
