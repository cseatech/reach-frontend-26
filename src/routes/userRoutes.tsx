import type { RouteObject } from "react-router-dom";
import { Home } from "../userSide/pages/Home";
import { AboutPage } from "../userSide/pages/AboutPage";
import { EventsPage } from "../userSide/pages/EventsPage";
import { EventDetailPage } from "../userSide/pages/EventDetailPage";
import { PageWrapper } from "../userSide/components/general/PageWrapper";

function HomeRoute() {
  return (
    <PageWrapper>
      <Home />
    </PageWrapper>
  );
}

function AboutRoute() {
  return (
    <PageWrapper>
      <AboutPage />
    </PageWrapper>
  );
}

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
  { path: "/", element: <HomeRoute /> },
  { path: "/about", element: <AboutRoute /> },
  { path: "/events", element: <EventsRoute /> },
  { path: "/events/:event_id", element: <EventDetailRoute /> },
];
