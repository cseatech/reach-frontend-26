import type { RouteObject } from 'react-router-dom';
import { userRoutes } from './userRoutes';
import { authRoutes } from './authRoutes';
import { profileRoutes } from './profileRoutes';
import { adminRoutes } from './adminRoutes';
import { Navigate } from 'react-router-dom';

const combinedRoutes = [
  ...userRoutes,
  ...authRoutes,
  ...profileRoutes,
  ...adminRoutes,
  { path: '*', element: <Navigate to="/" replace /> },
] as RouteObject[];

export const allRoutes = combinedRoutes;