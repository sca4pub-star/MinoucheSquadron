/* Elegant line icons + a few filled storybook marks */

interface IconProps {
  className?: string;
}

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

export function PawIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <ellipse cx="12" cy="15.4" rx="4.6" ry="3.9" />
      <ellipse cx="5.4" cy="10.6" rx="1.9" ry="2.5" transform="rotate(-18 5.4 10.6)" />
      <ellipse cx="9.2" cy="6.6" rx="1.9" ry="2.6" transform="rotate(-7 9.2 6.6)" />
      <ellipse cx="14.8" cy="6.6" rx="1.9" ry="2.6" transform="rotate(7 14.8 6.6)" />
      <ellipse cx="18.6" cy="10.6" rx="1.9" ry="2.5" transform="rotate(18 18.6 10.6)" />
    </svg>
  );
}

export function PlayIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M7 4.8v14.4c0 .9 1 1.5 1.8 1L20 13a1.2 1.2 0 0 0 0-2L8.8 3.9c-.8-.5-1.8.1-1.8.9Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PauseIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <rect x="6" y="4.5" width="4" height="15" rx="1.4" fill="currentColor" stroke="none" />
      <rect x="14" y="4.5" width="4" height="15" rx="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SoundOnIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M11 5 6.5 8.8H3.8a.8.8 0 0 0-.8.8v4.8c0 .45.35.8.8.8h2.7L11 19V5Z" />
      <path d="M14.5 9a4.4 4.4 0 0 1 0 6" />
      <path d="M17 6.5a8 8 0 0 1 0 11" />
    </svg>
  );
}

export function SoundOffIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M11 5 6.5 8.8H3.8a.8.8 0 0 0-.8.8v4.8c0 .45.35.8.8.8h2.7L11 19V5Z" />
      <path d="m15 9.5 5 5m0-5-5 5" />
    </svg>
  );
}

export function CloseIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function HelpIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.4 9.2a2.7 2.7 0 1 1 3.7 2.5c-.8.3-1.1.9-1.1 1.8" />
      <circle cx="12" cy="17" r="0.6" fill="currentColor" />
    </svg>
  );
}

export function TrophyIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
      <path d="M8 5H5.5a2.5 2.5 0 0 0 2.6 4M16 5h2.5a2.5 2.5 0 0 1-2.6 4" />
      <path d="M12 13v3.5M8.5 20h7M10 16.5h4l.7 3.5H9.3l.7-3.5Z" />
    </svg>
  );
}

export function DownloadIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M12 4v10m0 0 4-4m-4 4-4-4" />
      <path d="M4 17v2a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-2" />
    </svg>
  );
}

export function KeyboardIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
      <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6" />
    </svg>
  );
}

export function TouchIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M9 11.5V6a1.8 1.8 0 0 1 3.6 0v4.2" />
      <path d="M12.6 10.2a1.7 1.7 0 0 1 3.4.3v2.9c0 3.6-2.2 6.6-5.6 6.6-2.2 0-3.6-1-4.8-2.9l-1.9-3a1.6 1.6 0 0 1 2.6-1.8L9 14" />
    </svg>
  );
}

export function CrownIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M3.5 8 5 18h14l1.5-10-4.8 3.4L12 5l-3.7 6.4L3.5 8Z" fill="currentColor" fillOpacity="0.18" />
      <path d="M5 18h14" />
    </svg>
  );
}

export function BombIcon({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="11" cy="14.5" r="6.5" fill="currentColor" opacity="0.95" />
      <path d="M15.5 9.5c.8-2 2.4-3 4.5-3-.3 2.2-1.4 3.6-3.4 4.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="m17.5 4 1 1.6M20 3.5l-.4 1.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8.6 12.4a3.4 3.4 0 0 0-1.2 3.4" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function FishIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M3 12c3-4.5 9-5.5 13-2.2L21 7v10l-5-2.8C12 17.5 6 16.5 3 12Z" />
      <circle cx="8.2" cy="11.4" r="0.7" fill="currentColor" />
    </svg>
  );
}

export function ShieldIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M12 3 5 5.8v5.4c0 4.4 2.9 7.9 7 9.8 4.1-1.9 7-5.4 7-9.8V5.8L12 3Z" />
      <path d="m9 11.8 2.1 2.1L15.4 9.6" />
    </svg>
  );
}

export function WeaponIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M12 3v18M12 3 9 6.5M12 3l3 3.5" />
      <path d="M5 8v13M5 8 2.8 10.6M5 8l2.2 2.6" />
      <path d="M19 8v13M19 8l-2.2 2.6M19 8l2.2 2.6" />
    </svg>
  );
}

export function StarOrnament({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 1.5c.7 5.6 4.9 9.8 10.5 10.5-5.6.7-9.8 4.9-10.5 10.5C11.3 16.9 7.1 12.7 1.5 12 7.1 11.3 11.3 7.1 12 1.5Z" />
    </svg>
  );
}

export function RestartIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1" />
      <path d="M3 4v4.5h4.5" />
    </svg>
  );
}

export function HomeIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="m4 11 8-7 8 7" />
      <path d="M6 10v9a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-9" />
      <path d="M10 20v-5h4v5" />
    </svg>
  );
}
