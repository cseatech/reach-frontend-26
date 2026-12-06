import type { RouteObject } from 'react-router-dom';
import ProfilePage from '../userSide/pages/ProfilePage';
import ProtectedRoute from '../userSide/components/ProtectedRoute';
import { PageWrapper } from '../userSide/components/PageWrapper';

export const profileRoutes: RouteObject[] = [
  {
    path: '/profile',
    element: (
      <ProtectedRoute>
        <PageWrapper>
          <ProfilePage />
        </PageWrapper>
      </ProtectedRoute>
    ),
  },
];