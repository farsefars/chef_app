
import React from 'react';

export const ClipboardListIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M16 2H8C6.34 2 5 3.34 5 5v14c0 1.66 1.34 3 3 3h8c1.66 0 3-1.34 3-3V5c0-1.66-1.34-2-3-2zm2 17c0 .55-.45 1-1 1H8c-.55 0-1-.45-1-1V5c0-.55.45-1 1-1h8c.55 0 1 .45 1 1v14z" />
    <path d="M11 7h4v2h-4zm0 4h4v2h-4zm0 4h4v2h-4zM9 7H7v2h2zm0 4H7v2h2zm0 4H7v2h2z" />
  </svg>
);
