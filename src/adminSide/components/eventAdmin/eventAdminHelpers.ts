import type { EventItem, EventWinnerRecord, ParticipantUser } from '../../../services/eventsApi';

export const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

export type EventTypeFilter = 'all' | 'technical' | 'non-technical';

export function filterEventsByNameAndType(
    events: EventItem[],
    searchQuery: string,
    typeFilter: EventTypeFilter,
): EventItem[] {
    const query = searchQuery.trim().toLowerCase();
    return events.filter((event) => {
        const eventType = (event.event_type || '').toLowerCase();
        const matchesType =
            typeFilter === 'all' ||
            (typeFilter === 'technical'
                ? eventType.includes('tech') && !eventType.includes('non')
                : eventType.includes('non'));
        return matchesType && event.event_name.toLowerCase().includes(query);
    });
}

export function groupParticipantsByTeam(
    list: ParticipantUser[],
): { [teamNo: number]: ParticipantUser[] } {
    const map: { [teamNo: number]: ParticipantUser[] } = {};
    list.forEach((p) => {
        const tNo = p.team_no || 0;
        if (!map[tNo]) map[tNo] = [];
        map[tNo].push(p);
    });
    return map;
}

export const WINNER_POSITION_OPTIONS = [
    { value: 1, label: '1st Place' },
    { value: 2, label: '2nd Place' },
    { value: 3, label: '3rd Place' },
] as const;

export function getPositionLabel(position: number): string {
    const found = WINNER_POSITION_OPTIONS.find((opt) => opt.value === position);
    return found ? found.label : `Position #${position}`;
}

export function getPositionBadgeClass(position: number): string {
    if (position === 1) {
        return 'bg-amber-500/20 border-amber-400/60 text-amber-300';
    }
    if (position === 2) {
        return 'bg-slate-400/20 border-slate-300/50 text-slate-200';
    }
    return 'bg-orange-500/20 border-orange-400/60 text-orange-300';
}

export interface WinnerTeamGroup {
    key: string;
    team_no: number | null;
    position: number;
    awarded_at: string | null;
    members: EventWinnerRecord[];
}

export function groupWinnersByTeam(list: EventWinnerRecord[]): WinnerTeamGroup[] {
    const map = new Map<string, WinnerTeamGroup>();
    list.forEach((w) => {
        const key =
            w.team_no !== null && w.team_no !== undefined
                ? `team-${w.team_no}`
                : `individual-${w.csea_code || w.register_number}`;
        const existing = map.get(key);
        if (existing) {
            existing.members.push(w);
        } else {
            map.set(key, {
                key,
                team_no: w.team_no ?? null,
                position: w.position,
                awarded_at: w.awarded_at,
                members: [w],
            });
        }
    });

    return Array.from(map.values()).sort((a, b) => {
        if (a.position !== b.position) return a.position - b.position;
        return (a.team_no ?? Number.MAX_SAFE_INTEGER) - (b.team_no ?? Number.MAX_SAFE_INTEGER);
    });
}
