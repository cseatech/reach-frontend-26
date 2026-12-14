import React from 'react';
import { ArrowLeft, CalendarDays } from 'lucide-react';

interface EventsPlaceholderPageProps {
  onBackToHome: () => void;
}

/**
 * EventsPlaceholderPage (Dummy Placeholder for Co-Developers)
 * -----------------------------------------------------------
 * Route: `/events` (wired in `src/App.tsx` via `EventsRoute`)
 *
 * Note: The legacy/API-connected events page remains intact at
 * `src/userSide/pages/EventsPage.tsx` (plus `EventDetailPage.tsx` and
 * `src/services/eventsApi.ts`).
 *
 * TODO (Co-developer handoff):
 * 1. Build the new REACH '27 events UI here (or switch `EventsRoute` in
 *    `src/App.tsx` back to `EventsPage` when ready) using `src/services/eventsApi.ts`.
 * 2. Follow `.agents/rules/design-system.md` & `src/tokens.css`
 *    (Charred Clay `--color-base`, `--bg-surface`, Rust Copper `--border-strong`,
 *     Ember Red `--color-primary` ignition hover/active states).
 * 3. Re-enable `/events/:event_id` (`EventDetailRoute`) in `src/App.tsx` if needed.
 */
export const EventsPlaceholderPage: React.FC<EventsPlaceholderPageProps> = ({ onBackToHome }) => {
  return (
    <div
      className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl w-full mx-auto flex flex-col justify-center"
      style={{ fontFamily: 'var(--font-body)', color: 'var(--text-primary)' }}
    >
      <div
        className="rounded-xl p-8 sm:p-12 flex flex-col items-start gap-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: 'var(--border-width) solid var(--border-strong)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <div className="flex items-center gap-3">
          <CalendarDays
            className="w-5 h-5"
            style={{ color: 'var(--color-secondary)' }}
            aria-hidden="true"
          />
          <span
            className="text-xs uppercase tracking-widest"
            style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-accent)' }}
          >
            Events — Placeholder
          </span>
        </div>

        <h1
          className="font-bold tracking-tight"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--fs-h1)',
            lineHeight: 'var(--lh-tight)',
            color: 'var(--text-primary)',
          }}
        >
          Events page coming soon
        </h1>

        <p
          className="max-w-2xl"
          style={{
            fontSize: 'var(--fs-body)',
            lineHeight: 'var(--lh-normal)',
            color: 'var(--text-secondary)',
          }}
        >
          This dummy page is wired to <code style={{ fontFamily: 'var(--font-mono)' }}>/events</code>{' '}
          for co-developers building the REACH &apos;27 events lineup. Existing event APIs and
          legacy views remain untouched in{' '}
          <code style={{ fontFamily: 'var(--font-mono)' }}>EventsPage.tsx</code> and{' '}
          <code style={{ fontFamily: 'var(--font-mono)' }}>eventsApi.ts</code>.
        </p>

        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-medium cursor-pointer"
          style={{
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-light)',
            minHeight: '44px',
          }}
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>
      </div>
    </div>
  );
};
