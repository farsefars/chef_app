
import React from 'react';

export const HourglassIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M18,2H6v2.59c0,1.13,0.42,2.19,1.17,3l2.83,3.09L7.17,13.77C6.42,14.58,6,15.64,6,16.77V22h12v-5.23 c0-1.13-0.42-2.19-1.17-3l-2.83-3.09l2.83-3.09C17.58,6.78,18,5.72,18,4.59V2z M16,16.77c0,0.57-0.22,1.1-0.62,1.5H8.62 C8.22,17.87,8,17.34,8,16.77v-1.54l3-3.27c0.39-0.42,0.39-1.07,0-1.49l-3-3.27V4h8v2.23c0,0.57-0.22,1.1-0.62,1.5L13,10.49 c-0.39,0.42-0.39,1.07,0,1.49l3,3.27V16.77z"/>
  </svg>
);
