import "./boot";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import "@/i18n/config";
import "./globals.css";
import { AppProviders } from "./providers";
import { router, routerReady } from "./router";

// wait for the lazy page so the prerendered html is swapped without a loader flash
void routerReady().then(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <AppProviders>
        <RouterProvider router={router} />
        <Analytics />
      </AppProviders>
    </StrictMode>,
  );
});
