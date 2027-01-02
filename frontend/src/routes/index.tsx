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
import { MyTicketsPage } from "@/modules/ticket/pages/MyTicketsPage";
import { TicketDetailPage } from "@/modules/ticket/pages/TicketDetailPage";
import { AssignedTicketsPage } from "@/modules/ticket/pages/AssignedTicketsPage";
import { QueuePage } from "@/modules/ticket/pages/QueuePage";
import { AllTicketsPage } from "@/modules/ticket/pages/AllTicketsPage";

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
          { path: "/tickets", element: <MyTicketsPage /> },
          { path: "/tickets/:id", element: <TicketDetailPage /> },
          {
            element: (
              <ProtectedRoute allowedRoles={["TECHNICIAN", "IT_HEAD"]} />
            ),
            children: [
              { path: "/tickets/queue", element: <QueuePage /> },
              { path: "/tickets/assigned", element: <AssignedTicketsPage /> },
              { path: "/tickets/all", element: <AllTicketsPage /> },
            ],
          },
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
