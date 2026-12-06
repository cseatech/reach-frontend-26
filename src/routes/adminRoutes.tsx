import type { RouteObject } from 'react-router-dom';
import CertAdminPage from '../adminSide/pages/CertAdminPage';

export const adminRoutes: RouteObject[] = [
  { path: '/admin/certificates', element: <CertAdminPage /> },
  { path: '/admin/certificate', element: <CertAdminPage /> },
];