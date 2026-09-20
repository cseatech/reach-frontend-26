import { env } from '../config/env';

const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || env.apiUrl || 'http://localhost:5000/api/v1';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  count?: number;
  data?: T;
  token?: string;
  error?: string;
}

export interface EventItem {
  event_id: number;
  event_name: string;
  description?: string | null;
  max_team_size?: number;
  event_type?: string;
  prize?: number | null;
}

export interface WinnerItem {
  event_name: string;
  csea_code: string;
  full_name: string;
  position: number;
  awarded_at: string;
  register_number?: string | null;
  phone?: string | null;
  email?: string | null;
}

export interface InsertWinnerPayload {
  name?: string;
  full_name?: string;
  csea_code?: string;
  event_id: number | string;
  position: number | string;
}

export interface InsertWinnerResult {
  csea_code: string;
  full_name: string;
  event_id: number;
  event_name: string;
  position: number;
  awarded_at: string;
}

export interface ApiError extends Error {
  status?: number;
}

async function handleResponse<T = any>(response: Response): Promise<ApiResponse<T>> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errorMsg = data.message || data.error || `Request failed with status ${response.status}`;
    const err: ApiError = new Error(errorMsg);
    err.status = response.status;
    throw err;
  }
  return data;
}

/**
 * Admin Login for Certificates
 * POST /api/v1/admin/certificate/login
 */
export async function certificateLogin(username: string, password: string): Promise<ApiResponse> {
  const response = await fetch(`${API_BASE_URL}/admin/certificate/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  });
  return handleResponse(response);
}

/**
 * Fetch all events (Public)
 * GET /api/v1/events
 */
export async function fetchEvents(): Promise<ApiResponse<EventItem[]>> {
  const response = await fetch(`${API_BASE_URL}/events`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return handleResponse<EventItem[]>(response);
}

/**
 * Record a Winner
 * POST /api/v1/admin/certificate/winners
 */
export async function insertWinner(
  token: string,
  payload: InsertWinnerPayload
): Promise<ApiResponse<InsertWinnerResult>> {
  const response = await fetch(`${API_BASE_URL}/admin/certificate/winners`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      name: payload.name?.trim() || payload.full_name?.trim() || undefined,
      csea_code: payload.csea_code?.trim() || undefined,
      event_id: Number(payload.event_id),
      position: Number(payload.position),
    }),
  });
  return handleResponse<InsertWinnerResult>(response);
}

/**
 * List all Winners (for verification)
 * GET /api/v1/admin/certificate/winners
 */
export async function fetchWinners(token: string): Promise<ApiResponse<WinnerItem[]>> {
  const response = await fetch(`${API_BASE_URL}/admin/certificate/winners`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  return handleResponse<WinnerItem[]>(response);
}

/**
 * Admin certificate download (streams PDF)
 * GET /api/v1/admin/certificate/download?csea_code=XX&event_id=YY
 */
export async function adminDownloadCertificate(
  token: string,
  csea_code: string,
  event_id: number
): Promise<Blob> {
  const url = `${API_BASE_URL}/admin/certificate/download?csea_code=${encodeURIComponent(csea_code)}&event_id=${event_id}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const err: ApiError = new Error((data as any).message || `Failed to download certificate (${response.status})`);
    err.status = response.status;
    throw err;
  }
  return response.blob();
}
