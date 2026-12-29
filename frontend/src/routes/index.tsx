import { createBrowserRouter } from "react-router";
import { AppLayout } from "@/components/AppLayout";
import { ChangePasswordPage } from "@/modules/auth/pages/ChangePasswordPage";
import { LoginPage } from "@/modules/auth/pages/LoginPage";
import { UsersPage } from "@/modules/user/pages/UsersPage";
import { ForbiddenPage } from "./ForbiddenPage";
import { HomePage } from "./HomePage";
import { NotFoundPage } from "./NotFoundPage";
import { ProtectedRoute } from "./ProtectedRoute";
import { NewTicketPage } from "@/modules/ticket/pages/NewTicketPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/change-password", element: <ChangePasswordPage /> },
      {
        element: <AppLayout />,
        children: [
          { path: "/", element: <HomePage /> },
          { path: "/tickets/new", element: <NewTicketPage /> },
          {
            element: <ProtectedRoute allowedRoles={["ADMIN"]} />,
            children: [{ path: "/users", element: <UsersPage /> }],
          },
          { path: "/forbidden", element: <ForbiddenPage /> },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);