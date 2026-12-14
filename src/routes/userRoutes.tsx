import type { RouteObject } from "react-router-dom";
import { Home } from "../userSide/pages/Home";
import { EventsPage } from "../userSide/pages/EventsPage";
import { EventDetailPage } from "../userSide/pages/EventDetailPage";
import { PageWrapper } from "../userSide/components/general/PageWrapper";

function EventsRoute() {
  return (
    <PageWrapper>
      <EventsPage
        onBackToHome={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      />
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
  { path: "/", element: <Home /> },
  { path: "/events", element: <EventsRoute /> },
  { path: "/events/:event_id", element: <EventDetailRoute /> },
];
