import React, { useRef, useState } from "react";
import "../styles/password-input.css";

interface PasswordInputProps {
  id: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
}

const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  value,
  onChange,
  placeholder,
  required = false,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const visibilityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showPassword = () => {
    if (visibilityTimer.current) {
      clearTimeout(visibilityTimer.current);
    }

    setIsVisible(true);
    visibilityTimer.current = setTimeout(() => {
      setIsVisible(false);
    }, 2000);
  };

  return (
    <div className="password-input-wrapper">
      <input
        id={id}
        type={isVisible ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
      />
      <button
        type="button"
        className="password-visibility-btn"
        onClick={showPassword}
        aria-label="Show password for 2 seconds"
        title="Show password for 2 seconds"
      >
        <span className="password-eye-icon" aria-hidden="true" />
      </button>
    </div>
  );
};

export default PasswordInput;
