import React from 'react';
import { Mail } from 'lucide-react';

interface FooterProps {
  className?: string;
}

export const Footer: React.FC<FooterProps> = ({ className = '' }) => {
  return (
    <footer className={`relative z-10 w-full border-t border-cyan-500/10 py-5 px-4 sm:px-6 lg:px-8 font-jakarta ${className}`}>
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center sm:justify-end gap-4 text-xs text-slate-400 relative">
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
            className="text-slate-400 hover:text-cyan-400 transition-colors"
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
            className="text-slate-400 hover:text-cyan-400 transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
              <rect x="2" y="9" width="4" height="12" />
              <circle cx="4" cy="4" r="2" />
            </svg>
          </a>

          {/* Mail */}
          <a
            href="mailto:sync26@cseaceg.org.in"
            aria-label="Email"
            className="text-slate-400 hover:text-cyan-400 transition-colors"
          >
            <Mail className="w-4 h-4" />
          </a>
        </div>
      </div>
    </footer>
  );
};
