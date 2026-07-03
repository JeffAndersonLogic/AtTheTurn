import type { CSSProperties, ReactNode } from "react";

/* ---------- Icon system (1.75px stroke, geometric, consistent) — ported from v4 ---------- */
interface IconProps {
  d: ReactNode;
  size?: number;
  filled?: boolean;
  style?: CSSProperties;
}

const Icon = ({ d, size = 20, filled = false, style }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"}
    stroke={filled ? "none" : "currentColor"} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
    style={{ display: "block", ...style }} aria-hidden="true">
    {d}
  </svg>
);

type IconLeafProps = Omit<IconProps, "d">;

export const IconFlag = (p: IconLeafProps) => <Icon {...p} d={<><path d="M5 21V4" /><path d="M5 4c4.5-2.2 8 2.2 13 0v9c-5 2.2-8.5-2.2-13 0" /></>} />;
export const IconUsers = (p: IconLeafProps) => <Icon {...p} d={<><circle cx="9" cy="8" r="3.25" /><path d="M3.5 20c.6-3.4 2.8-5 5.5-5s4.9 1.6 5.5 5" /><path d="M15.5 5.4a3.25 3.25 0 0 1 0 5.2" /><path d="M17.8 15.3c1.6.7 2.5 2.2 2.7 4.7" /></>} />;
export const IconCalendar = (p: IconLeafProps) => <Icon {...p} d={<><rect x="4" y="5.5" width="16" height="15" rx="2.5" /><path d="M4 10.5h16" /><path d="M8.5 3.5v3.5M15.5 3.5v3.5" /></>} />;
export const IconBook = (p: IconLeafProps) => <Icon {...p} d={<><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v17.5H7.5A2.5 2.5 0 0 0 5 22z" /><path d="M5 19.5A2.5 2.5 0 0 1 7.5 17H19" /><path d="M9.5 7.5h5.5" /></>} />;
export const IconPalette = (p: IconLeafProps) => <Icon {...p} d={<><path d="M12 21a9 9 0 1 1 8.6-11.7c.6 2-1 3.7-3.1 3.7h-1.8a2.3 2.3 0 0 0-1.8 3.7c.9 1.2.2 4.3-1.9 4.3z" /><circle cx="8" cy="10" r="0.6" fill="currentColor" stroke="none" /><circle cx="12" cy="7.5" r="0.6" fill="currentColor" stroke="none" /><circle cx="16" cy="10" r="0.6" fill="currentColor" stroke="none" /></>} />;
export const IconTrophy = (p: IconLeafProps) => <Icon {...p} d={<><path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 5H5.5a0 0 0 0 0 0 0c0 2.6 1.1 4.2 2.9 4.7M16 5h2.5c0 2.6-1.1 4.2-2.9 4.7" /><path d="M12 13v3.5" /><path d="M8.5 20h7M10 16.5h4a0 0 0 0 1 0 0l.6 3.5H9.4z" /></>} />;
export const IconPin = (p: IconLeafProps) => <Icon {...p} d={<><path d="M12 21s6.5-5.7 6.5-11a6.5 6.5 0 1 0-13 0c0 5.3 6.5 11 6.5 11z" /><circle cx="12" cy="9.8" r="2.2" /></>} />;
export const IconPlus = (p: IconLeafProps) => <Icon {...p} d={<path d="M12 5.5v13M5.5 12h13" />} />;
export const IconChevron = (p: IconLeafProps) => <Icon {...p} d={<path d="M8.5 5.5 15 12l-6.5 6.5" />} />;
export const IconCheck = (p: IconLeafProps) => <Icon {...p} d={<path d="M4.5 12.5 10 18 19.5 6.5" />} />;
export const IconShield = (p: IconLeafProps) => <Icon {...p} d={<><path d="M12 2.5 19.5 5v6c0 5-3.2 8.6-7.5 10.5C7.7 19.6 4.5 16 4.5 11V5z" /><path d="M8.8 12l2.2 2.2 4.2-4.6" /></>} />;
/* The turn glyph — a dogleg arrow, the brand mark */
export const IconTurn = (p: IconLeafProps) => <Icon {...p} d={<><path d="M5 19V9.5A4.5 4.5 0 0 1 9.5 5H17" /><path d="M13.5 1.5 17 5l-3.5 3.5" /></>} />;
