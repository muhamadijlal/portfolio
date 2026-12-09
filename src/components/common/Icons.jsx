/** Ikon garis sederhana (stroke = currentColor). */
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

export function ArrowUpRightIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M7 17 17 7M8 7h9v9" /></svg>);
}
export function ArrowRightIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
}
export function PlusIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M12 5v14M5 12h14" /></svg>);
}
export function MenuIcon({ size = 20 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M4 8h16M4 16h16" /></svg>);
}
export function CloseIcon({ size = 20 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M6 6l12 12M18 6 6 18" /></svg>);
}
export function LockIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>);
}
export function AlertIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M12 4 2.5 20h19L12 4ZM12 10v4.5M12 17.5v.01" /></svg>);
}
export function CheckIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>);
}
export function LinkedinIcon({ size = 14 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M8 11v6M8 7.5v.01M12 17v-6M12 13.5a2.5 2.5 0 0 1 5 0V17" /></svg>);
}
export function GithubIcon({ size = 14 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M9 19c-4 1.4-4-2-6-2.5m12 4.5v-3.5a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.5 2.7 5.5 3 5.5 3a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.4c0 4.6 2.8 5.7 5.5 6a3 3 0 0 0-.8 2.3V21" /></svg>);
}
export function MailIcon({ size = 14 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>);
}

export function SunIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
}
export function MoonIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>);
}
export function MonitorIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>);
}

export const SOCIAL_ICONS = { linkedin: LinkedinIcon, github: GithubIcon, email: MailIcon };

export function ChevronUpIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="m6 15 6-6 6 6" /></svg>);
}
export function ChevronDownIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="m6 9 6 6 6-6" /></svg>);
}
export function InfoIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></svg>);
}
export function CheckCircleIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.5 2.5 4.5-5" /></svg>);
}
export function XCircleIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6M15 9l-6 6" /></svg>);
}
export function ChevronRightIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="m9 6 6 6-6 6" /></svg>);
}
export function TrashIcon({ size = 16 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>);
}
