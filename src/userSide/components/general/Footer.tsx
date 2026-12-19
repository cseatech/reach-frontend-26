import React, { useState } from 'react';
import { Mail } from 'lucide-react';

interface FooterProps {
  className?: string;
}

export const Footer: React.FC<FooterProps> = ({ className = '' }) => {
  
  const [hovered, setHovered] = useState([false, false, false]);

  const handleHover = (index: number, isHovered: boolean) => {
    setHovered((prev) =>
      prev.map((item, i) => (i === index ? isHovered : item))
    );
  };

  return (
    <footer className={`relative z-10 w-full border-t py-5 px-4 sm:px-6 lg:px-8 font-jakarta ${className}`} style={{borderColor: 'var(--color-base)'}}>
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center sm:justify-end gap-4 text-xs relative"
      style={{color:'var(--color-light)'}}>
        <p className="text-center sm:absolute sm:left-1/2 sm:-translate-x-1/2 whitespace-nowrap">
          © 2026 CSEA-CEG. All Rights Reserved.
        </p>

        {/* Social SVGs */}
        <div className="flex items-center gap-4 sm:ml-auto">
          {/* Instagram */}
          <a
            href="https://www.instagram.com/csea_ceg/"
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            onMouseEnter={() => handleHover(0, true)}
            onMouseLeave={() => handleHover(0, false)}
            style={{color: hovered[0] ? 'var(--color-accent)' : 'inherit' }}
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
          </a>

          {/* LinkedIn */}
          <a
            href="https://www.linkedin.com/company/csea-ceg/"
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            onMouseEnter={() => handleHover(1, true)}
            onMouseLeave={() => handleHover(1, false)}
            style={{color: hovered[1] ? 'var(--color-accent)' : 'inherit' }}
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
              <rect x="2" y="9" width="4" height="12" />
              <circle cx="4" cy="4" r="2" />
            </svg>
          </a>

          {/* Mail */}
          <a
            href="mailto:cseaceg27@gmail.com"
            aria-label="Email"
            onMouseEnter={() => handleHover(2, true)}
            onMouseLeave={() => handleHover(2, false)}
            style={{color: hovered[2] ? 'var(--color-accent)' : 'inherit' }}
          >
            <Mail className="w-4 h-4" />
          </a>
        </div>
      </div>
    </footer>
  );
};
