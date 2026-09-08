import React from "react";
interface PasswordInputProps {
    id: string;
    value: string;
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    required?: boolean;
    className?: string;
}
declare const PasswordInput: React.FC<PasswordInputProps>;
export default PasswordInput;
