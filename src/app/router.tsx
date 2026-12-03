import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import { SiteLayout } from "./routes/site-layout";
import { RouteError } from "./routes/route-error";
import HomePage from "./routes/home-page";

// Home is eager (landing page); everything else is code-split.
const BookingPage = lazy(() => import("./routes/booking-page"));
const GalleryPage = lazy(() => import("./routes/gallery-page"));
const LoginPage = lazy(() => import("./routes/login-page"));
const NotFoundPage = lazy(() => import("./routes/not-found-page"));
const AdminLayout = lazy(() => import("./routes/admin/admin-layout"));
const AdminBookingsPage = lazy(() => import("./routes/admin/bookings-page"));
const AdminServicesPage = lazy(() => import("./routes/admin/services-page"));
const AdminGalleryPage = lazy(() => import("./routes/admin/gallery-page"));
const AdminUsersPage = lazy(() => import("./routes/admin/users-page"));

export const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "booking", element: <BookingPage /> },
      { path: "gallery", element: <GalleryPage /> },
      { path: "login", element: <LoginPage /> },
      {
        path: "admin",
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminBookingsPage /> },
          { path: "bookings", element: <AdminBookingsPage /> },
          { path: "services", element: <AdminServicesPage /> },
          { path: "gallery", element: <AdminGalleryPage /> },
          { path: "users", element: <AdminUsersPage /> },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
