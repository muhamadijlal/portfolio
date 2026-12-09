/** Ikon navigasi sidebar admin (garis, stroke = currentColor). Hanya dipakai admin. */
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

function icon(paths) {
  return function NavIcon({ size = 18 }) {
    return (<svg width={size} height={size} viewBox="0 0 24 24" {...base}>{paths}</svg>);
  };
}

export const DashboardIcon = icon(<><rect x="3.5" y="3.5" width="7" height="8" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="5" rx="1.5" /><rect x="13.5" y="11.5" width="7" height="9" rx="1.5" /><rect x="3.5" y="14.5" width="7" height="6" rx="1.5" /></>);
export const ProjectsIcon = icon(<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12.5l9 5 9-5M3 16.5l9 5 9-5" />);
export const BlogIcon = icon(<path d="M5 4h11l3 3v13H5V4ZM8 10h8M8 14h8M8 17.5h5" />);
export const TechStackIcon = icon(<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />);
export const JourneyIcon = icon(<path d="M6 20V4m0 0h11l-2 4 2 4H6" />);
export const PrinciplesIcon = icon(<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7L12 3Z" />);
export const SiteSettingsIcon = icon(<path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM6 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z" />);
export const MediaIcon = icon(<><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="m4 16 5-5 4 4 3-3 4 4M9 9v.01" /></>);
export const CvIcon = icon(<path d="M6 3.5h8l4 4v13H6v-17ZM14 3.5v4h4M9 12h6M9 15.5h6" />);
export const KeyIcon = icon(<path d="M14.5 9.5a4 4 0 1 1-1.2-2.8M13 10.5l7.5 7.5M17 14l2.5-2.5M10.5 9.5v.01" />);
export const ExternalIcon = icon(<path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5" />);
export const LogoutIcon = icon(<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />);
export const SidebarToggleIcon = icon(<><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M9.5 4.5v15" /></>);
