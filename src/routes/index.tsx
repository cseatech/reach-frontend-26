import type { RouteObject } from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import { userRoutes } from './userRoutes';
import { authRoutes } from './authRoutes';
import { profileRoutes } from './profileRoutes';

const combinedRoutes = [
  ...userRoutes,
  ...authRoutes,
  ...profileRoutes,
  { path: '*', element: <Navigate to="/" replace /> },
] as RouteObject[];

export const allRoutes = combinedRoutes;
