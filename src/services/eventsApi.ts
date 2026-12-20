import axios from 'axios';
import { env } from "../config/env";

// API Service for SYNC '26 Event Management Backend Endpoints
// Connects to /api/v1 Express backend using Axios

const API_BASE_URL = env.apiUrl;

export interface EventRound {
    round_num: number;
    date?: string | null;
    start_time?: string | null;
    end_time?: string | null;
    venue?: string | null;
}

export interface EventItem {
    event_id: number;
    event_name: string;
    description: string | null;
    max_team_size: number | null;
    event_type: 'technical' | 'non-technical' | 'flagship' | string;
    prize: string | null;
    contact: any | null; // api returns contact obj with admin names as key
    access_granted_at?: string;
    rounds?: EventRound[];
}

export interface ParticipantUser {
    user_id?: number;
    csea_code: string;
    register_number: string;
    full_name: string;
    email: string;
    phone: string;
    college: string;
    department: string;
    year: string;
    gender?: string;
    team_no?: number;
    registered_at?: string;
}

export interface ParticipantEventsResponse {
    participant: ParticipantUser;
    registered_events: EventItem[];
}

export interface AdminUser {
    admin_id: number;
    name: string;
    email: string;
    position?: string;
    domain?: string;
    privileged?: boolean;
    access_granted_by?: number;
    access_granted_at?: string;
}

// Centralized Axios Instance
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

/**
 * Reusable Error Handler to extract server messages from Axios errors
 */
function handleApiError(err: unknown, defaultMessage: string): Error {
    if (axios.isAxiosError(err)) {
        const serverMessage = err.response?.data?.message;
        if (serverMessage) return new Error(serverMessage);
        if (err.response?.status) return new Error(`${defaultMessage} (HTTP ${err.response.status})`);
    }
    if (err instanceof Error) return err;
    return new Error(defaultMessage);
}

// ── 1. PUBLIC ENDPOINTS ───────────────────────────────────────

/**
 * GET /api/v1/events
 * Returns list of all events
 */
export async function fetchAllEvents(): Promise<EventItem[]> {
    try {
        const { data } = await apiClient.get('/events');
        return data.data || [];
    } catch (err) {
        throw handleApiError(err, 'Failed to fetch events list');
    }
}

/**
 * GET /api/v1/events/:event_id
 * Returns event details for a single event
 */
export async function fetchEventDetails(eventId: number | string): Promise<EventItem> {
    try {
        const { data } = await apiClient.get(`/events/${eventId}`);
        return data.data;
    } catch (err) {
        throw handleApiError(err, `Failed to fetch event ${eventId}`);
    }
}

/**
 * GET /api/v1/events/participant/:csea_code
 * Returns all events a participant is registered for
 */
export async function fetchParticipantEvents(
    cseaCode: string,
): Promise<ParticipantEventsResponse> {
    try {
        const { data } = await apiClient.get(
            `/events/participant/${encodeURIComponent(cseaCode)}`
        );
        return data.data;
    } catch (err) {
        throw handleApiError(err, `Failed to fetch events for participant ${cseaCode}`);
    }
}

// ── 2. ADMIN ENDPOINTS ────────────────────────────────────────

/**
 * GET /api/v1/admin/participant/:csea_code
 * Returns full profile of a participant by CSEA Code
 */
export async function fetchParticipantProfile(
    cseaCode: string,
): Promise<ParticipantUser> {
    try {
        const { data } = await apiClient.get(
            `/admin/participant/${encodeURIComponent(cseaCode)}`
        );
        return data.data;
    } catch (err) {
        throw handleApiError(err, `Student not found: ${cseaCode}`);
    }
}

/**
 * GET /api/v1/admin/events
 * Returns all events assigned to current authenticated admin
 */
export async function fetchAdminAssignedEvents(): Promise<{
    admin: { admin_id: number; name: string };
    assigned_events: EventItem[];
}> {
    try {
        const { data } = await apiClient.get('/admin/events');
        return data.data;
    } catch (err) {
        throw handleApiError(err, 'Failed to fetch assigned events');
    }
}

/**
 * GET /api/v1/admin/events/:event_id/participants
 * Returns all participants registered for an event with team_no
 */
export async function fetchEventParticipants(
    eventId: number | string,
): Promise<{ event: { event_id: number; event_name: string }; participants: ParticipantUser[] }> {
    try {
        const { data } = await apiClient.get(
            `/admin/events/${eventId}/participants`
        );
        return data.data;
    } catch (err) {
        throw handleApiError(err, `Failed to fetch participants for event ${eventId}`);
    }
}

/**
 * GET /api/v1/admin/events/:event_id/r2participants
 * Returns all participants registered for an event with team_no
 */
export async function fetchR2Participants(
    eventId: number | string,
): Promise<{ event: { event_id: number; event_name: string }; participants: ParticipantUser[] }> {
    try {
        const { data } = await apiClient.get(
            `/admin/events/${eventId}/r2participants`
        );
        // console.log('R2 Participants Data:', data.data); // Debug log
        return data.data;
    } catch (err) {
        throw handleApiError(err, `Failed to fetch participants for event ${eventId}`);
    }
}

/**
 * POST /api/v1/admin/events/:event_id/participants
 * Team up / add participants by array of csea_codes
 */
export async function addEventParticipants(
    eventId: number | string,
    cseaCodes: string[],
): Promise<{ success: boolean; message: string; data?: any }> {
    try {
        const { data } = await apiClient.post(
            `/admin/events/${eventId}/participants`,
            { csea_codes: cseaCodes }
        );
        return data;
    } catch (err: any) {
        throw handleApiError(err, 'Failed to add participants');
    }
}

/**
 * POST /api/v1/admin/events/:event_id/r2participants/:team_no
 * add entire team to r2 by team_no
 */
export async function addR2Team(
    eventId: number | string,
    teamNo: number | string,
): Promise<{ success: boolean; message: string; data?: any }> {
    try {
        const { data } = await apiClient.post(
            `/admin/events/${eventId}/r2participants/${teamNo}`
        );
        return data;
    } catch (err: any) {
        throw handleApiError(err, 'Failed to add team to r2');
    }
}
/**
 * DELETE /api/v1/admin/events/:event_id/r2participants/:team_no
 * Remove entire team by team_no from r2
 */
export async function removeR2Team(
    eventId: number | string,
    teamNo: number | string,
): Promise<{ success: boolean; message: string; data?: any }> {
    try {
        const { data } = await apiClient.delete(
            `/admin/events/${eventId}/r2team/${teamNo}`
        );
        return data;
    } catch (err: any) {
        throw handleApiError(err, 'Failed to remove team from r2');
    }
}
/**
 * DELETE /api/v1/admin/events/:event_id/participant
 * Remove single participant by csea_code
 */
export async function removeEventParticipant(
    eventId: number | string,
    cseaCode: string,
): Promise<{ success: boolean; message: string; data?: any }> {
    try {
        const { data } = await apiClient.delete(`/admin/events/${eventId}/participant`, {
            data: { csea_code: cseaCode },
        });
        return data;
    } catch (err: any) {
        throw handleApiError(err, 'Failed to remove participant');
    }
}

/**
 * DELETE /api/v1/admin/events/:event_id/team/:team_no
 * Remove entire team by team_no
 */
export async function removeEventTeam(
    eventId: number | string,
    teamNo: number | string,
): Promise<{ success: boolean; message: string; data?: any }> {
    try {
        const { data } = await apiClient.delete(
            `/admin/events/${eventId}/team/${teamNo}`
        );
        return data;
    } catch (err: any) {
        throw handleApiError(err, 'Failed to remove team');
    }
}

// ── 3. SUPERADMIN ENDPOINTS ────────────────────────────────────

/**
 * GET /api/v1/superadmin/admins
 * Returns all registered system administrators
 */
export async function fetchAllSystemAdmins(): Promise<AdminUser[]> {
    try {
        const { data } = await apiClient.get('/superadmin/admins');
        return data.data || [];
    } catch (err) {
        throw handleApiError(err, 'Failed to fetch system administrators');
    }
}

/**
 * GET /api/v1/superadmin/events/:event_id/admins
 * Returns all admins assigned to an event
 */
export async function fetchEventAdmins(
    eventId: number | string,
): Promise<{ event: { event_id: number; event_name: string }; count: number; admins: AdminUser[] }> {
    try {
        const { data } = await apiClient.get(
            `/superadmin/events/${eventId}/admins`
        );
        return data.data;
    } catch (err) {
        throw handleApiError(err, `Failed to fetch assigned admins for event ${eventId}`);
    }
}

/**
 * POST /api/v1/superadmin/events/:event_id/admin
 * Assigns an admin to an event { admin_id }
 */
export async function assignEventAdmin(
    eventId: number | string,
    adminId: number,
): Promise<{ success: boolean; message: string; data?: any }> {
    try {
        const { data } = await apiClient.post(
            `/superadmin/events/${eventId}/admin`,
            { admin_id: adminId }
        );
        return data;
    } catch (err: any) {
        throw handleApiError(err, 'Failed to assign admin to event');
    }
}

/**
 * DELETE /api/v1/superadmin/events/:event_id/admin
 * Removes an admin from an event { admin_id }
 */
export async function removeEventAdmin(
    eventId: number | string,
    adminId: number,
): Promise<{ success: boolean; message: string; data?: any }> {
    try {
        const { data } = await apiClient.delete(`/superadmin/events/${eventId}/admin`, {
            data: { admin_id: adminId },
        });
        return data;
    } catch (err: any) {
        throw handleApiError(err, 'Failed to remove admin from event');
    }
}

export interface RoundDetail {
    round_num: number;
    date?: string | null;
    start_time?: string | null;
    end_time?: string | null;
    venue?: string | null;
}

export interface EventStatItem {
    event_id: number;
    event_name: string;
    event_type: string;
    description: string | null;
    max_team_size: number | null;
    prize: number | null;
    participation_count: number;
    team_count: number;
    rounds_count: number;
    admin_count: number;
    winner_count: number;
    rounds: RoundDetail[];
}

export interface SuperAdminStatsSummary {
    total_events: number;
    total_participations: number;
    total_unique_participants: number;
    total_users_registered: number;
    total_teams: number;
    total_rounds: number;
    tech_events_count: number;
    non_tech_events_count: number;
    tech_participations: number;
    non_tech_participations: number;
    tech_teams: number;
    non_tech_teams: number;
}

export interface SuperAdminDemographics {
    gender_distribution: Array<{ gender: string; count: number }>;
    top_departments: Array<{ department: string; count: number }>;
}

export interface RoundSummary {
    total_rounds: number;
    events_by_round_count: Record<string, number>;
    venues: Array<{ venue: string; count: number }>;
    rounds_per_event: Array<{
        event_id: number;
        event_name: string;
        event_type: string;
        rounds_count: number;
        rounds: RoundDetail[];
    }>;
}

export interface SuperAdminStatsResponse {
    summary: SuperAdminStatsSummary;
    demographics: SuperAdminDemographics;
    round_summary: RoundSummary;
    events: EventStatItem[];
}

/**
 * GET /api/v1/superadmin/stats
 * Returns aggregate event statistics and registered-user demographics
 */
export async function fetchSuperAdminStats(): Promise<SuperAdminStatsResponse> {
    try {
        const { data } = await apiClient.get('/superadmin/stats');
        return data.data;
    } catch (err) {
        throw handleApiError(err, 'Failed to fetch superadmin statistics');
    }
}

// ── 4. MARKS ENDPOINTS ─────────────────────────────────────────

export interface TeamMark {
    team_no: number;
    marks: string | null;
    updated_at?: string | null;
}

/**
 * GET /api/v1/admin/events/:event_id/marks
 * Returns all team marks for a given event
 */
export async function fetchEventMarks(
    eventId: number | string,
): Promise<{ event: { event_id: number; event_name: string }; marks: TeamMark[] }> {
    try {
        const { data } = await apiClient.get(`/admin/events/${eventId}/marks`);
        return data.data;
    } catch (err) {
        throw handleApiError(err, `Failed to fetch marks for event ${eventId}`);
    }
}

/**
 * PUT /api/v1/admin/events/:event_id/team/:team_no/marks
 * Upsert marks for a specific team in an event
 */
export async function upsertTeamMarks(
    eventId: number | string,
    teamNo: number | string,
    marks: number,
): Promise<{ success: boolean; message: string; data?: any }> {
    try {
        const { data } = await apiClient.put(
            `/admin/events/${eventId}/team/${teamNo}/marks`,
            { marks }
        );
        return data;
    } catch (err: any) {
        throw handleApiError(err, 'Failed to update team marks');
    }
}

// ── 5. WINNERS SUPERADMIN ENDPOINTS ────────────────────────────

export interface WinnerEventSummary {
    event_id: number;
    event_name: string;
}

export interface WinnerMemberSummary {
    csea_code: string | null;
    full_name: string;
}

export interface AddWinnerTeamResponse {
    event: WinnerEventSummary;
    team_no: number;
    position: number;
    awarded_at: string;
    winners: WinnerMemberSummary[];
}

export interface RemoveWinnerTeamResponse {
    event: WinnerEventSummary;
    team_no: number;
    removed: WinnerMemberSummary[];
}

export interface EventWinnerRecord {
    csea_code: string | null;
    register_number: string;
    full_name: string;
    email: string;
    phone: string;
    college: string;
    department: string;
    year: number;
    team_no: number | null;
    position: number;
    awarded_at: string | null;
}

export interface EventWinnersResponse {
    event: WinnerEventSummary;
    winners: EventWinnerRecord[];
}

export interface AllWinnerRecord {
    event_id: number;
    event_name: string;
    team_no: number | null;
    position: number;
    csea_code: string | null;
    register_number: string;
    full_name: string;
    email: string;
    phone: string;
    college: string;
    department: string;
    year: number;
    awarded_at: string | null;
}

/**
 * POST /api/v1/admin/winners
 * Adds a Round 2 team as winners for an event at the given position (1-3)
 */
export async function addWinnerTeam(
    eventId: number | string,
    teamNo: number | string,
    position: number | string,
): Promise<{ success: boolean; message: string; data?: AddWinnerTeamResponse }> {
    try {
        const { data } = await apiClient.post('/admin/winners', {
            event_id: Number(eventId),
            team_no: Number(teamNo),
            position: Number(position),
        });
        return data;
    } catch (err: any) {
        throw handleApiError(err, 'Failed to add winner team');
    }
}

/**
 * DELETE /api/v1/admin/:event_id/winners/:team_no
 * Removes a winning team from an event
 */
export async function removeWinnerTeam(
    eventId: number | string,
    teamNo: number | string,
): Promise<{ success: boolean; message: string; data?: RemoveWinnerTeamResponse }> {
    try {
        const { data } = await apiClient.delete(
            `/admin/${encodeURIComponent(String(eventId))}/winners/${encodeURIComponent(String(teamNo))}`,
        );
        return data;
    } catch (err: any) {
        throw handleApiError(err, 'Failed to remove winner team');
    }
}

/**
 * GET /api/v1/superadmin/winners
 * Returns all winners across all events
 */
export async function fetchAllWinners(): Promise<AllWinnerRecord[]> {
    try {
        const { data } = await apiClient.get('/superadmin/winners');
        return data.data || [];
    } catch (err) {
        throw handleApiError(err, 'Failed to fetch all winners');
    }
}

/**
 * GET /api/v1/admin/winners/:event_id
 * Returns all winners for a specific event
 */
export async function fetchEventWinners(
    eventId: number | string,
): Promise<EventWinnersResponse> {
    try {
        const { data } = await apiClient.get(
            `/admin/winners/${encodeURIComponent(String(eventId))}`,
        );
        return data.data;
    } catch (err) {
        throw handleApiError(err, `Failed to fetch winners for event ${eventId}`);
    }
}
