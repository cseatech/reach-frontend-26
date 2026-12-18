import { useAuth } from '../../context/AuthContext';
import { PublicEventView } from '../components/events/PublicEventView';

export const EventsPage = () => {
  const { user, isAuthenticated } = useAuth();

  const isLoggedIn = Boolean(isAuthenticated && user);

  return (
    <div className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto font-inter flex flex-col space-y-8">
      <div className="flex-1">
        <PublicEventView
          isLoggedIn={isLoggedIn}
        />
      </div>
    </div>
  );
};
