import type { ReactNode } from "react";

function Icon({ children, className = "size-4" }: { children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {children}
    </svg>
  );
}

export const GridIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <rect x="2" y="2" width="5" height="6.5" rx="1" />
    <rect x="9" y="2" width="5" height="3.5" rx="1" />
    <rect x="2" y="11" width="5" height="3" rx="1" />
    <rect x="9" y="8" width="5" height="6" rx="1" />
  </Icon>
);

export const CompassIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <circle cx="8" cy="8" r="6" />
    <path d="m10.6 5.4-1.5 3.7-3.7 1.5 1.5-3.7z" />
  </Icon>
);

export const SearchIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <circle cx="7" cy="7" r="4.5" />
    <path d="m10.5 10.5 3 3" />
  </Icon>
);
export const CloseIcon = () => (
  <Icon>
    <path d="m4 4 8 8M12 4l-8 8" />
  </Icon>
);
export const ChevronDownIcon = () => (
  <Icon>
    <path d="m4 6 4 4 4-4" />
  </Icon>
);
export const ChevronRightIcon = () => (
  <Icon>
    <path d="m6 4 4 4-4 4" />
  </Icon>
);
export const ArrowLeftIcon = () => (
  <Icon>
    <path d="M13 8H3m4-4L3 8l4 4" />
  </Icon>
);
export const ExternalIcon = () => (
  <Icon>
    <path d="M9 3h4v4M13 3 7.5 8.5M11 9.5V13H3V5h3.5" />
  </Icon>
);
export const FilterIcon = () => (
  <Icon>
    <path d="M2.5 4.5h11M4.5 8h7M6.5 11.5h3" />
  </Icon>
);
export const LockIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <rect x="3" y="7" width="10" height="6.5" rx="1.5" />
    <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
  </Icon>
);
export const ClockIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <circle cx="8" cy="8" r="5.5" />
    <path d="M8 5v3l2 1.5" />
  </Icon>
);
export const StackIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <path d="m8 2.5 5.5 2.75L8 8 2.5 5.25zM2.5 8 8 10.75 13.5 8M2.5 10.75 8 13.5l5.5-2.75" />
  </Icon>
);
export const FlagIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <path d="M4 14V2.5M4 3h8l-2 3 2 3H4" />
  </Icon>
);
export const ArrowRightIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <path d="M3 8h10M9 4l4 4-4 4" />
  </Icon>
);
export const PeopleIcon = () => (
  <Icon className="size-5">
    <circle cx="6" cy="5.5" r="2.25" />
    <path d="M2 13c.4-2.2 2-3.3 4-3.3s3.6 1.1 4 3.3M10.5 3.5a2.2 2.2 0 0 1 0 4M12 9.9c1.1.5 1.8 1.5 2 3.1" />
  </Icon>
);
export const CoinsIcon = () => (
  <Icon className="size-5">
    <circle cx="8" cy="8" r="5.5" />
    <path d="M9.8 6.3C9.4 5.7 8.8 5.5 8 5.5c-1 0-1.8.5-1.8 1.25C6.2 8.5 9.9 7.5 9.9 9.3c0 .75-.8 1.25-1.9 1.25-.9 0-1.6-.3-2-.9M8 4.4v7.2" />
  </Icon>
);
export const CalendarIcon = () => (
  <Icon className="size-5">
    <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" />
    <path d="M2.5 6.75h11M5.5 2v2.5M10.5 2v2.5" />
  </Icon>
);
export const TrendIcon = () => (
  <Icon className="size-5">
    <path d="M2.5 13.5h11M4 11V8.5M8 11V5.5M12 11V2.5" />
  </Icon>
);
export const CopyIcon = () => (
  <Icon>
    <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
    <path d="M10.5 5.5v-1.5a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" />
  </Icon>
);
export const CheckIcon = () => (
  <Icon>
    <path d="m3 8.5 3.5 3.5L13 4.5" />
  </Icon>
);
export const UserIcon = () => (
  <Icon>
    <circle cx="8" cy="5.5" r="2.5" />
    <path d="M3 13.5c.6-2.4 2.6-3.5 5-3.5s4.4 1.1 5 3.5" />
  </Icon>
);
