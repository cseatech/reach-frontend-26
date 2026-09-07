export interface EventItem {
    id: string;
    title: string;
    category: 'technical' | 'non-technical' | 'flagship';
    shortDesc: string;
    fullDesc: string;
    prizes: string;
    teamSize: string;
    mode: 'Offline' | 'Online' | 'Hybrid';
    timing: string;
    venue: string;
    depthZone: string;
    rules: string[];
    rounds: string[];
    coordinators: {
        name: string;
        phone: string;
    }[];
    tags: string[];
    icon: string;
}
export interface FlagshipItem {
    id: string;
    title: string;
    subtitle: string;
    desc: string;
    prizes: string;
    teamSize: string;
    tracks: string[];
    perks: string[];
}
export interface WorkshopItem {
    id: string;
    title: string;
    badge: string;
    fee: string;
    instructor: string;
    instructorRole: string;
    date: string;
    venue: string;
    topics: string[];
    perks: string[];
}
export interface ScheduleItem {
    day: 1 | 2;
    time: string;
    title: string;
    venue: string;
    depthZone: string;
    category: 'Tech' | 'Non-Tech' | 'Workshop' | 'Flagship' | 'Ceremony';
}
export interface TeamMember {
    name: string;
    callsign: string;
    role: string;
    subRole: string;
    year: string;
    avatarUrl: string;
}
export interface ContactItem {
    name: string;
    role: string;
    phone: string;
    email: string;
}
export interface SponsorItem {
    name: string;
    category: string;
    logo: string;
}
export interface DepthZoneItem {
    depth: string;
    zone: string;
    label: string;
    color: string;
}
export declare const SYNC_DATA: {
    title: string;
    tagline: string;
    department: string;
    institution: string;
    association: string;
    dates: string;
    aboutCSEA: string;
    aboutSYNC: string;
    depthZones: DepthZoneItem[];
    events: EventItem[];
    flagships: FlagshipItem[];
    workshops: WorkshopItem[];
    schedule: ScheduleItem[];
    team: TeamMember[];
    contacts: ContactItem[];
    sponsors: SponsorItem[];
};
