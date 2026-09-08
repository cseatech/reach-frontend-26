import React from 'react';
interface LoginModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLoginSuccess: (user: {
        name: string;
        email: string;
        passId?: string;
    }) => void;
}
export declare const LoginModal: React.FC<LoginModalProps>;
export {};
