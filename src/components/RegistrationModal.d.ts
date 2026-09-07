import React from 'react';
interface RegistrationModalProps {
    isOpen: boolean;
    onClose: () => void;
    preselectedEventId?: string;
}
export declare const RegistrationModal: React.FC<RegistrationModalProps>;
export {};
