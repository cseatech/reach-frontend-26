import React from 'react';
export type AppView = 'home' | 'events' | 'workshops' | 'auth';
interface NavbarProps {
    onOpenRegister: () => void;
    onOpenLogin?: () => void;
    currentUser?: {
        name: string;
        email: string;
        passId?: string;
    } | null;
    onLogout?: () => void;
    currentView: AppView;
    onNavigate: (view: AppView, sectionId?: string) => void;
}
export declare const Navbar: React.FC<NavbarProps>;
export {};
