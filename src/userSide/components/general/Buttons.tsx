interface IgnisAuthButtonProps {
  isCurrent: boolean;
  onClick: () => void;
  buttonText: string;
}

/** Secondary companion CTA: live orbiting glowing border, dual-state contrast & state flash. */
export function IgnisLoginButton({ isCurrent, onClick, buttonText }: IgnisAuthButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={isCurrent ? 'page' : undefined}
      className="ignis-btn ignis-btn--login"
    >
      <span className="ignis-btn__aura" aria-hidden="true">
        <span className="ignis-btn__aura-core" />
      </span>
      <span className="ignis-btn__shell">
        <span className="ignis-btn__pulse">
          <span className="ignis-btn__body">
            <span className="ignis-btn__orbit-wrap" aria-hidden="true">
              <span className="ignis-btn__orbit-scrolled" />
              <span className="ignis-btn__orbit" />
            </span>
            <span className="ignis-btn__inner-face" aria-hidden="true">
              <span className="ignis-btn__inner-scrolled" />
              <span className="ignis-btn__sheen" />
              <span className="ignis-btn__flash" />
            </span>
            <span className="ignis-btn__content">
              <span className="ignis-btn__label">{buttonText}</span>
            </span>
          </span>
        </span>
      </span>
    </button>
  );
}

/** Primary magnet CTA: living molten surface, dual-state separation & staggered flash. */
export function IgnisRegisterButton({ isCurrent, onClick, buttonText }: IgnisAuthButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={isCurrent ? 'page' : undefined}
      className="ignis-btn ignis-btn--register"
    >
      <span className="ignis-btn__aura" aria-hidden="true">
        <span className="ignis-btn__aura-core" />
      </span>
      <span className="ignis-btn__shell">
        <span className="ignis-btn__pulse">
          <span className="ignis-btn__body">
            <span className="ignis-btn__clip" aria-hidden="true">
              <span className="ignis-btn__flow" />
              <span className="ignis-btn__flow-scrolled" />
              <span className="ignis-btn__sheen" />
              <span className="ignis-btn__flash" />
            </span>
            <span className="ignis-btn__edge-scrolled" aria-hidden="true" />
            <span className="ignis-btn__edge" aria-hidden="true" />
            <span className="ignis-btn__content">
              <span className="ignis-btn__label">{buttonText}</span>
              <span className="ignis-btn__arrow-wrap" aria-hidden="true">
                <svg
                  className="ignis-btn__arrow"
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M3 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                    stroke="currentColor"
                    strokeWidth="1.65"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </span>
          </span>
        </span>
      </span>
    </button>
  );
}