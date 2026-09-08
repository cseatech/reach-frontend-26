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
    contact: any | null;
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
/**
 * GET /api/v1/events
 * Returns list of all events
 */
export declare function fetchAllEvents(): Promise<EventItem[]>;
/**
 * GET /api/v1/events/:event_id
 * Returns event details for a single event
 */
export declare function fetchEventDetails(eventId: number | string): Promise<EventItem>;
/**
 * GET /api/v1/events/participant/:csea_code
 * Returns all events a participant is registered for
 */
export declare function fetchParticipantEvents(cseaCode: string): Promise<ParticipantEventsResponse>;
/**
 * GET /api/v1/admin/participant/:csea_code
 * Returns full profile of a participant by CSEA Code
 */
export declare function fetchParticipantProfile(cseaCode: string): Promise<ParticipantUser>;
/**
 * GET /api/v1/admin/events
 * Returns all events assigned to current authenticated admin
 */
export declare function fetchAdminAssignedEvents(): Promise<{
    admin: {
        admin_id: number;
        name: string;
    };
    assigned_events: EventItem[];
}>;
/**
 * GET /api/v1/admin/events/:event_id/participants
 * Returns all participants registered for an event with team_no
 */
export declare function fetchEventParticipants(eventId: number | string): Promise<{
    event: {
        event_id: number;
        event_name: string;
    };
    participants: ParticipantUser[];
}>;
/**
 * POST /api/v1/admin/events/:event_id/participants
 * Team up / add participants by array of csea_codes
 */
export declare function addEventParticipants(eventId: number | string, cseaCodes: string[]): Promise<{
    success: boolean;
    message: string;
    data?: any;
}>;
/**
 * DELETE /api/v1/admin/events/:event_id/participant
 * Remove single participant by csea_code
 */
export declare function removeEventParticipant(eventId: number | string, cseaCode: string): Promise<{
    success: boolean;
    message: string;
    data?: any;
}>;
/**
 * DELETE /api/v1/admin/events/:event_id/team/:team_no
 * Remove entire team by team_no
 */
export declare function removeEventTeam(eventId: number | string, teamNo: number | string): Promise<{
    success: boolean;
    message: string;
    data?: any;
}>;
/**
 * GET /api/v1/superadmin/admins
 * Returns all registered system administrators
 */
export declare function fetchAllSystemAdmins(): Promise<AdminUser[]>;
/**
 * GET /api/v1/superadmin/events/:event_id/admins
 * Returns all admins assigned to an event
 */
export declare function fetchEventAdmins(eventId: number | string): Promise<{
    event: {
        event_id: number;
        event_name: string;
    };
    count: number;
    admins: AdminUser[];
}>;
/**
 * POST /api/v1/superadmin/events/:event_id/admin
 * Assigns an admin to an event { admin_id }
 */
export declare function assignEventAdmin(eventId: number | string, adminId: number): Promise<{
    success: boolean;
    message: string;
    data?: any;
}>;
/**
 * DELETE /api/v1/superadmin/events/:event_id/admin
 * Removes an admin from an event { admin_id }
 */
export declare function removeEventAdmin(eventId: number | string, adminId: number): Promise<{
    success: boolean;
    message: string;
    data?: any;
}>;
