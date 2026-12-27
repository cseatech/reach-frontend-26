import React, { useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface PasswordInputProps {
  id: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
  toggleClassName?: string;
}

const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  value,
  onChange,
  placeholder,
  required = false,
  className = "",
  toggleClassName = "",
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const visibilityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const togglePassword = () => {
    if (isVisible) {
      if (visibilityTimer.current) clearTimeout(visibilityTimer.current);
      setIsVisible(false);
    } else {
      setIsVisible(true);
      if (visibilityTimer.current) clearTimeout(visibilityTimer.current);
      visibilityTimer.current = setTimeout(() => {
        setIsVisible(false);
      }, 2500);
    }
  };

  return (
    <div className="relative w-full flex items-center">
      <input
        id={id}
        type={isVisible ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={
          className ||
          "w-full bg-[#030e20]/80 border border-cyan-500/30 rounded-xl px-4 py-3 pr-11 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-inter shadow-inner"
        }
      />
      <button
        type="button"
        className={
          toggleClassName ||
          "absolute right-3 p-1.5 text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
        }
        onClick={togglePassword}
        aria-label={isVisible ? "Hide password" : "Show password"}
        title={isVisible ? "Hide password" : "Show password"}
      >
        {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
};

export default PasswordInput;
