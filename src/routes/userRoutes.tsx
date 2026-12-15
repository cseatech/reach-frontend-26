import type { RouteObject } from "react-router-dom";
import { ReachHomePage } from "../userSide/pages/ReachHomePage";
import { EventsPage } from "../userSide/pages/EventsPage";
import { EventDetailPage } from "../userSide/pages/EventDetailPage";
import { PageWrapper } from "../userSide/components/general/PageWrapper";

function EventsRoute() {
  return (
    <PageWrapper>
      <EventsPage />
    </PageWrapper>
  );
}

function EventDetailRoute() {
  return (
    <PageWrapper>
      <EventDetailPage />
    </PageWrapper>
  );
}

export const userRoutes: RouteObject[] = [
  { path: "/", element: <ReachHomePage /> },
  { path: "/events", element: <EventsRoute /> },
  { path: "/events/:event_id", element: <EventDetailRoute /> },
];
