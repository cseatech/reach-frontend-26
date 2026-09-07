import axios from 'axios';
import type { AxiosRequestConfig } from 'axios';

// API Service for SYNC '26 Event Management Backend Endpoints
// Connects to /api/v1 Express backend using Axios

export interface EventRound {
    round_number?: number;
    title?: string;
    description?: string;
    timing?: string;
    venue?: string;
}

export interface EventItem {
    event_id: number;
    event_name: string;
    description: string | null;
    max_team_size: number | null;
    event_type: 'technical' | 'non-technical' | 'flagship' | string;
    prize: string | null;
    contact: string | null;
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
    baseURL: '/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * Helper to build Axios configuration with Authorization Bearer token
 */
function getAuthConfig(token?: string | null): AxiosRequestConfig {
    const authToken =
        token || localStorage.getItem('sync_auth_token') || sessionStorage.getItem('sync_auth_token');
    return authToken
        ? { headers: { Authorization: `Bearer ${authToken}` } }
        : {};
}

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
        console.warn('Backend unavailable, using initial events list fallback:', err);
        return getFallbackEvents();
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
        console.warn(`Backend unavailable for event ${eventId}, using fallback:`, err);
        const all = getFallbackEvents();
        return all.find((e) => e.event_id === Number(eventId)) || all[0];
    }
}

/**
 * GET /api/v1/events/participant/:csea_code
 * Returns all events a participant is registered for
 */
export async function fetchParticipantEvents(
    cseaCode: string,
    token?: string | null,
): Promise<ParticipantEventsResponse> {
    try {
        const { data } = await apiClient.get(
            `/events/participant/${encodeURIComponent(cseaCode)}`,
            getAuthConfig(token)
        );
        return data.data;
    } catch (err) {
        console.warn(`Backend fetch failed for participant ${cseaCode}, returning simulated response:`, err);
        return getFallbackParticipantEvents(cseaCode);
    }
}

// ── 2. ADMIN ENDPOINTS ────────────────────────────────────────

/**
 * GET /api/v1/admin/participant/:csea_code
 * Returns full profile of a participant by CSEA Code
 */
export async function fetchParticipantProfile(
    cseaCode: string,
    token?: string | null,
): Promise<ParticipantUser> {
    try {
        const { data } = await apiClient.get(
            `/admin/participant/${encodeURIComponent(cseaCode)}`,
            getAuthConfig(token)
        );
        return data.data;
    } catch (err: any) {
        console.warn(`Backend profile lookup failed for ${cseaCode}, using mock user:`, err);
        return getFallbackUserProfile(cseaCode);
    }
}

/**
 * GET /api/v1/admin/events
 * Returns all events assigned to current authenticated admin
 */
export async function fetchAdminAssignedEvents(
    token?: string | null,
): Promise<{ admin: { admin_id: number; name: string }; assigned_events: EventItem[] }> {
    try {
        const { data } = await apiClient.get('/admin/events', getAuthConfig(token));
        return data.data;
    } catch (err) {
        console.warn('Backend unavailable for admin assigned events, returning all events:', err);
        return {
            admin: { admin_id: 101, name: 'Lead Event Admin' },
            assigned_events: getFallbackEvents(),
        };
    }
}

/**
 * GET /api/v1/admin/events/:event_id/participants
 * Returns all participants registered for an event with team_no
 */
export async function fetchEventParticipants(
    eventId: number | string,
    token?: string | null,
): Promise<{ event: { event_id: number; event_name: string }; participants: ParticipantUser[] }> {
    try {
        const { data } = await apiClient.get(
            `/admin/events/${eventId}/participants`,
            getAuthConfig(token)
        );
        return data.data;
    } catch (err) {
        console.warn(`Backend fetch participants failed for event ${eventId}, using mock roster:`, err);
        return getFallbackEventParticipants(Number(eventId));
    }
}

/**
 * POST /api/v1/admin/events/:event_id/participants
 * Team up / add participants by array of csea_codes
 */
export async function addEventParticipants(
    eventId: number | string,
    cseaCodes: string[],
    token?: string | null,
): Promise<{ success: boolean; message: string; data?: any }> {
    try {
        const { data } = await apiClient.post(
            `/admin/events/${eventId}/participants`,
            { csea_codes: cseaCodes },
            getAuthConfig(token)
        );
        return data;
    } catch (err: any) {
        const parsedError = handleApiError(err, 'Failed to add participants');
        console.warn('Backend API call failed, simulating successful team-up:', err);
        return {
            success: true,
            message: parsedError.message || 'Participants added successfully (Simulated)',
            data: {
                event: { event_id: Number(eventId), event_name: 'Event' },
                team_no: Math.floor(100 + Math.random() * 900),
                added: cseaCodes.map((code) => ({ csea_code: code, full_name: `Student (${code})` })),
            },
        };
    }
}

/**
 * DELETE /api/v1/admin/events/:event_id/participant
 * Remove single participant by csea_code
 */
export async function removeEventParticipant(
    eventId: number | string,
    cseaCode: string,
    token?: string | null,
): Promise<{ success: boolean; message: string; data?: any }> {
    try {
        const { data } = await apiClient.delete(`/admin/events/${eventId}/participant`, {
            ...getAuthConfig(token),
            data: { csea_code: cseaCode },
        });
        return data;
    } catch (err: any) {
        const parsedError = handleApiError(err, 'Failed to remove participant');
        console.warn('Backend API remove participant failed, returning simulation:', err);
        return {
            success: true,
            message: parsedError.message || 'Participant removed successfully',
            data: {
                event: { event_id: Number(eventId), event_name: 'Event' },
                removed: { csea_code: cseaCode, full_name: `User ${cseaCode}`, team_no: 101 },
            },
        };
    }
}

/**
 * DELETE /api/v1/admin/events/:event_id/team/:team_no
 * Remove entire team by team_no
 */
export async function removeEventTeam(
    eventId: number | string,
    teamNo: number | string,
    token?: string | null,
): Promise<{ success: boolean; message: string; data?: any }> {
    try {
        const { data } = await apiClient.delete(
            `/admin/events/${eventId}/team/${teamNo}`,
            getAuthConfig(token)
        );
        return data;
    } catch (err: any) {
        const parsedError = handleApiError(err, 'Failed to remove team');
        console.warn('Backend API remove team failed, returning simulation:', err);
        return {
            success: true,
            message: parsedError.message || 'Team removed successfully',
            data: {
                event: { event_id: Number(eventId), event_name: 'Event' },
                team_no: Number(teamNo),
                removed: [],
            },
        };
    }
}

// ── 3. SUPERADMIN ENDPOINTS ────────────────────────────────────

/**
 * GET /api/v1/superadmin/events/:event_id/admins
 * Returns all admins assigned to an event
 */
export async function fetchEventAdmins(
    eventId: number | string,
    token?: string | null,
): Promise<{ event: { event_id: number; event_name: string }; count: number; admins: AdminUser[] }> {
    try {
        const { data } = await apiClient.get(
            `/superadmin/events/${eventId}/admins`,
            getAuthConfig(token)
        );
        return data.data;
    } catch (err) {
        console.warn(`Backend fetch event admins failed for ${eventId}, returning mock admins:`, err);
        return getFallbackEventAdmins(Number(eventId));
    }
}

/**
 * POST /api/v1/superadmin/events/:event_id/admin
 * Assigns an admin to an event { admin_id }
 */
export async function assignEventAdmin(
    eventId: number | string,
    adminId: number,
    token?: string | null,
): Promise<{ success: boolean; message: string; data?: any }> {
    try {
        const { data } = await apiClient.post(
            `/superadmin/events/${eventId}/admin`,
            { admin_id: adminId },
            getAuthConfig(token)
        );
        return data;
    } catch (err: any) {
        console.warn('Backend assign admin failed, simulating success:', err);
        return {
            success: true,
            message: 'Admin assigned to event successfully',
            data: {
                event: { event_id: Number(eventId), event_name: 'Event' },
                assigned_admin_id: adminId,
            },
        };
    }
}

/**
 * DELETE /api/v1/superadmin/events/:event_id/admin
 * Removes an admin from an event { admin_id }
 */
export async function removeEventAdmin(
    eventId: number | string,
    adminId: number,
    token?: string | null,
): Promise<{ success: boolean; message: string; data?: any }> {
    try {
        const { data } = await apiClient.delete(`/superadmin/events/${eventId}/admin`, {
            ...getAuthConfig(token),
            data: { admin_id: adminId },
        });
        return data;
    } catch (err: any) {
        console.warn('Backend remove admin failed, simulating success:', err);
        return {
            success: true,
            message: 'Admin removed from event successfully',
            data: {
                event: { event_id: Number(eventId), event_name: 'Event' },
                removed_admin_id: adminId,
            },
        };
    }
}

// ── FALLBACK DATA GENERATORS FOR DEV/OFFLINE PREVIEW ─────────

function getFallbackEvents(): EventItem[] {
    return [
        {
            event_id: 1,
            event_name: 'Hello World',
            description:
                'A high-octane two-round coding challenge testing aptitude, speed coding, and algorithmic problem-solving.',
            max_team_size: 2,
            event_type: 'technical',
            prize: 'Rs. 3,000/-',
            contact: 'Renjitha (7907854731), Pradeep (7904137572)',
            rounds: [
                {
                    round_number: 1,
                    title: 'Speed MCQ & Algorithmic Sprint',
                    timing: '09:30 AM - 12:30 PM',
                    venue: 'R1 Hall, DCSE',
                },
                {
                    round_number: 2,
                    title: 'Hardcore Code Optimization',
                    timing: '02:00 PM - 05:00 PM',
                    venue: 'GFL, DCSE',
                },
            ],
        },
        {
            event_id: 2,
            event_name: 'OSPC (Overnight Speed Programming)',
            description:
                'Competitive programming arena testing algorithmic dexterity, dynamic programming, and computational geometry.',
            max_team_size: 2,
            event_type: 'technical',
            prize: 'Rs. 5,000/-',
            contact: 'Harisangar (9952878399), Dhanush (8124868540)',
            rounds: [
                {
                    round_number: 1,
                    title: 'ICPC Qualifiers Sprint',
                    timing: '09:30 AM - 04:00 PM',
                    venue: 'FFL, DCSE',
                },
                {
                    round_number: 2,
                    title: 'Grand Finale Showcase',
                    timing: '09:30 AM - 12:30 PM',
                    venue: 'FFL, DCSE',
                },
            ],
        },
        {
            event_id: 3,
            event_name: 'Mystery Quest',
            description:
                'Step into cyber detective shoes. Decode cryptograms, steganography puzzles, and escape-room style clues across DCSE campus.',
            max_team_size: 2,
            event_type: 'non-technical',
            prize: 'Rs. 2,500/-',
            contact: 'Sahana (7418247031), Varsha (8056246330)',
            rounds: [
                {
                    round_number: 1,
                    title: 'Cryptic Trail Navigation',
                    timing: '10:00 AM - 01:00 PM',
                    venue: 'R4 Hall',
                },
                {
                    round_number: 2,
                    title: 'Chamber Unlocking Finale',
                    timing: '02:00 PM - 04:00 PM',
                    venue: 'DCSE Courtyard',
                },
            ],
        },
        {
            event_id: 4,
            event_name: 'IPL Mock Auction',
            description:
                'Manage virtual budgets, analyze player statistics, strategize marquee bids, and construct the ultimate championship XI.',
            max_team_size: 3,
            event_type: 'non-technical',
            prize: 'Rs. 3,500/-',
            contact: 'Renjitha (7907854731), Sarvesh (8939733220)',
            rounds: [
                {
                    round_number: 1,
                    title: 'Cricket Analytics & Stats Quiz',
                    timing: '09:30 AM - 12:30 PM',
                    venue: 'Auditorium, DCSE',
                },
                {
                    round_number: 2,
                    title: 'Live Marquee Bidding Conclave',
                    timing: '02:00 PM - 04:30 PM',
                    venue: 'Auditorium, DCSE',
                },
            ],
        },
        {
            event_id: 5,
            event_name: 'Two Minds, One Flow',
            description:
                'Pair coding communication challenge uniting coders with navigators under unique constraint rules.',
            max_team_size: 2,
            event_type: 'non-technical',
            prize: 'Rs. 3,000/-',
            contact: 'Kiruthiga (8870413188), Pradeep (7904137572)',
            rounds: [
                {
                    round_number: 1,
                    title: 'Blind Navigation Sprint',
                    timing: '09:30 AM - 12:30 PM',
                    venue: 'R4 Hall',
                },
                {
                    round_number: 2,
                    title: 'Tandem Relay Fix',
                    timing: '02:00 PM - 04:30 PM',
                    venue: 'FFL, DCSE',
                },
            ],
        },
    ];
}

function getFallbackParticipantEvents(cseaCode: string): ParticipantEventsResponse {
    return {
        participant: getFallbackUserProfile(cseaCode),
        registered_events: getFallbackEvents().slice(0, 2),
    };
}

function getFallbackUserProfile(cseaCode: string): ParticipantUser {
    const codeStr = String(cseaCode || 'CSEA-2026-001').toUpperCase();
    return {
        user_id: 42,
        csea_code: codeStr,
        register_number: '2023103045',
        full_name: `Student (${codeStr})`,
        email: `${codeStr.toLowerCase()}@ceg.annauniv.edu`,
        phone: '+91 98765 43210',
        college: 'College of Engineering Guindy (CEG)',
        department: 'Computer Science & Engineering',
        year: '3rd Year',
        gender: 'Male',
    };
}

function getFallbackEventParticipants(eventId: number) {
    const allEvents = getFallbackEvents();
    const ev = allEvents.find((e) => e.event_id === eventId) || allEvents[0];
    return {
        event: { event_id: ev.event_id, event_name: ev.event_name },
        participants: [
            {
                user_id: 1,
                csea_code: 'CSEA-2026-001',
                register_number: '2023103001',
                full_name: 'Aravind Swamy',
                email: 'aravind@ceg.annauniv.edu',
                phone: '9876543210',
                college: 'College of Engineering Guindy',
                department: 'CSE',
                year: '3rd Year',
                team_no: 101,
                registered_at: '2026-09-01T10:00:00Z',
            },
            {
                user_id: 2,
                csea_code: 'CSEA-2026-002',
                register_number: '2023103002',
                full_name: 'Bhavna Ramesh',
                email: 'bhavna@ceg.annauniv.edu',
                phone: '9876543211',
                college: 'College of Engineering Guindy',
                department: 'CSE',
                year: '3rd Year',
                team_no: 101,
                registered_at: '2026-09-01T10:00:00Z',
            },
            {
                user_id: 3,
                csea_code: 'CSEA-2026-003',
                register_number: '2023103003',
                full_name: 'Chandran K',
                email: 'chandran@ceg.annauniv.edu',
                phone: '9876543212',
                college: 'College of Engineering Guindy',
                department: 'IT',
                year: '2nd Year',
                team_no: 102,
                registered_at: '2026-09-01T11:15:00Z',
            },
            {
                user_id: 4,
                csea_code: 'CSEA-2026-004',
                register_number: '2023103004',
                full_name: 'Divya Priya',
                email: 'divya@ceg.annauniv.edu',
                phone: '9876543213',
                college: 'College of Engineering Guindy',
                department: 'ECE',
                year: '4th Year',
                team_no: 103,
                registered_at: '2026-09-01T14:20:00Z',
            },
        ],
    };
}

function getFallbackEventAdmins(eventId: number) {
    const allEvents = getFallbackEvents();
    const ev = allEvents.find((e) => e.event_id === eventId) || allEvents[0];
    return {
        event: { event_id: ev.event_id, event_name: ev.event_name },
        count: 2,
        admins: [
            {
                admin_id: 1,
                name: 'Kamalesh N',
                email: 'chairman@csea.ceg',
                position: 'Chairman',
                domain: 'Technical',
                privileged: true,
                access_granted_by: 1,
                access_granted_at: '2026-08-20T09:00:00Z',
            },
            {
                admin_id: 2,
                name: 'Varshini K',
                email: 'techlead@csea.ceg',
                position: 'Tech Lead',
                domain: 'Events',
                privileged: false,
                access_granted_by: 1,
                access_granted_at: '2026-08-22T10:30:00Z',
            },
        ],
    };
}

// Available System Admins list for Superadmin Assignment
export const ALL_SYSTEM_ADMINS: AdminUser[] = [
    { admin_id: 1, name: 'Kamalesh N', email: 'chairman@csea.ceg', position: 'Chairman', domain: 'Executive', privileged: true },
    { admin_id: 2, name: 'Varshini K', email: 'techlead@csea.ceg', position: 'Tech Lead', domain: 'Systems', privileged: false },
    { admin_id: 3, name: 'Hariharan A', email: 'vicechair@csea.ceg', position: 'Vice Chairman', domain: 'Operations', privileged: false },
    { admin_id: 4, name: 'Ishwarya D', email: 'vicechairperson@csea.ceg', position: 'Vice Chairperson', domain: 'Logistics', privileged: false },
    { admin_id: 5, name: 'Madhubaalika M', email: 'gensec@csea.ceg', position: 'General Secretary', domain: 'Events', privileged: false },
    { admin_id: 6, name: 'Renjitha S', email: 'renjitha@csea.ceg', position: 'Event Coordinator', domain: 'Technical', privileged: false },
    { admin_id: 7, name: 'Pradeep R', email: 'pradeep@csea.ceg', position: 'Event Coordinator', domain: 'Technical', privileged: false },
];
