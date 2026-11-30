import type { ParticipantUser } from '../../services/eventsApi';

/**
 * Escapes and sanitizes a cell value for RFC 4180 compliant CSV output.
 * Also neutralizes spreadsheet formula injection (=, +, -, @).
 */
export function formatCsvCell(value: unknown): string {
    if (value === null || value === undefined) {
        return '""';
    }

    let str = String(value).trim();

    // Prevent CSV Formula Injection
    if (/^[=+\-@\t\r]/.test(str)) {
        str = `'${str}`;
    }

    // Escape double quotes by doubling them
    const escaped = str.replace(/"/g, '""');

    // Always quote the value to preserve spaces, commas, and special characters
    return `"${escaped}"`;
}

/**
 * Formats a registration timestamp into a clean, human-readable date-time string.
 */
function formatRegisteredAt(isoString?: string): string {
    if (!isoString) return '-';
    try {
        const d = new Date(isoString);
        if (isNaN(d.getTime())) return isoString;
        return d.toLocaleString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
        });
    } catch {
        return isoString;
    }
}

/**
 * Converts a list of event participants into an RFC-4180 CSV string with UTF-8 BOM.
 * All registered participants are included, sorted by team number (ascending) and then full name.
 */
export function generateParticipantsCsv(participants: ParticipantUser[]): string {
    const headers = [
        'S.No',
        'Team Number',
        'CSEA Code',
        'Roll / Register No',
        'Full Name',
        'Email',
        'Phone',
        'College',
        'Department',
        'Year',
        'Gender',
        'Registered At',
    ];

    // Sort participants: group by team_no ascending (individual/null team last), then full_name
    const sorted = [...participants].sort((a, b) => {
        const teamA = typeof a.team_no === 'number' && a.team_no > 0 ? a.team_no : Number.MAX_SAFE_INTEGER;
        const teamB = typeof b.team_no === 'number' && b.team_no > 0 ? b.team_no : Number.MAX_SAFE_INTEGER;

        if (teamA !== teamB) {
            return teamA - teamB;
        }
        return (a.full_name || '').localeCompare(b.full_name || '');
    });

    const rows: string[] = [
        headers.map((h) => `"${h}"`).join(','),
    ];

    sorted.forEach((p, idx) => {
        const teamDisplay = typeof p.team_no === 'number' && p.team_no > 0
            ? `Team #${p.team_no}`
            : 'Individual';

        const row = [
            formatCsvCell(idx + 1),
            formatCsvCell(teamDisplay),
            formatCsvCell(p.csea_code || ''),
            formatCsvCell(p.register_number || ''),
            formatCsvCell(p.full_name || ''),
            formatCsvCell(p.email || ''),
            formatCsvCell(p.phone || ''),
            formatCsvCell(p.college || ''),
            formatCsvCell(p.department || ''),
            formatCsvCell(p.year || ''),
            formatCsvCell(p.gender || ''),
            formatCsvCell(formatRegisteredAt(p.registered_at)),
        ];

        rows.push(row.join(','));
    });

    // UTF-8 Byte Order Mark (BOM) ensures Microsoft Excel and Google Sheets open non-ASCII characters seamlessly
    return '\uFEFF' + rows.join('\r\n');
}

/**
 * Downloads the event participants CSV file directly in the browser.
 */
export function exportParticipantsToCsv(
    eventName: string,
    participants: ParticipantUser[],
    fileLabel: string = 'participants'
): void {
    if (!participants || participants.length === 0) {
        throw new Error('No participants to export.');
    }

    const csvContent = generateParticipantsCsv(participants);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

    // Sanitize event name for safe filename
    const sanitizedEventName = (eventName || 'Event')
        .replace(/[^a-zA-Z0-9_\- ]/g, '')
        .trim()
        .replace(/\s+/g, '_');

    const today = new Date().toISOString().split('T')[0];
    const filename = `${sanitizedEventName}_${fileLabel}_${today}.csv`;

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
