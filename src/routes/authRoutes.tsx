import type { RouteObject } from "react-router-dom";
import LoginPage from "../userSide/pages/LoginPage";
import RegisterPage from "../userSide/pages/RegisterPage";
import ForgotPasswordPage from "../userSide/pages/ForgotPasswordPage";
import AdminLoginPage from "../adminSide/pages/AdminLoginPage";
import PublicRoute from "../userSide/components/general/PublicRoute";
import { PageWrapper } from "../userSide/components/general/PageWrapper";

export const authRoutes: RouteObject[] = [
  {
    path: "/login",
    element: (
      <PublicRoute>
        <PageWrapper>
          <LoginPage />
        </PageWrapper>
      </PublicRoute>
    ),
  },
  {
    path: "/register",
    element: (
      <PublicRoute>
        <PageWrapper>
          <RegisterPage />
        </PageWrapper>
      </PublicRoute>
    ),
  },
  {
    path: "/forgot-password",
    element: (
      <PublicRoute>
        <PageWrapper>
          <ForgotPasswordPage />
        </PageWrapper>
      </PublicRoute>
    ),
  },
  {
    path: "/admin/login",
    element: (
      <PublicRoute>
        <PageWrapper>
          <AdminLoginPage />
        </PageWrapper>
      </PublicRoute>
    ),
  },
];
