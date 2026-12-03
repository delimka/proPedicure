import type { ComponentType } from "react";
import type { RouteObject } from "react-router-dom";
import { languages, defaultLanguage } from "@/i18n/languages";
import { SiteLayout } from "./routes/site-layout";
import { RouteError } from "./routes/route-error";
import HomePage from "./routes/home-page";

const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
});

const pages = (): RouteObject[] => [
  { index: true, Component: HomePage },
  { path: "teenused", lazy: page(() => import("./routes/services-page")) },
  { path: "teenused/:slug", lazy: page(() => import("./routes/service-page")) },
  { path: "booking", lazy: page(() => import("./routes/booking-page")) },
  { path: "gallery", lazy: page(() => import("./routes/gallery-page")) },
  { path: "login", lazy: page(() => import("./routes/login-page")) },
  {
    path: "admin",
    lazy: page(() => import("./routes/admin/admin-layout")),
    children: [
      { index: true, lazy: page(() => import("./routes/admin/bookings-page")) },
      { path: "bookings", lazy: page(() => import("./routes/admin/bookings-page")) },
      { path: "closed-days", lazy: page(() => import("./routes/admin/closed-days-page")) },
      { path: "services", lazy: page(() => import("./routes/admin/services-page")) },
      { path: "gallery", lazy: page(() => import("./routes/admin/gallery-page")) },
      { path: "users", lazy: page(() => import("./routes/admin/users-page")) },
    ],
  },
  { path: "*", lazy: page(() => import("./routes/not-found-page")) },
];

export const routes: RouteObject[] = [
  {
    Component: SiteLayout,
    errorElement: <RouteError />,
    children: [
      ...languages
        .filter((l) => l.code !== defaultLanguage)
        .map((l) => ({ path: l.code, children: pages() })),
      ...pages(),
    ],
  },
];
