import type { CSSProperties } from "react";

const paths = {
  home: "m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
  book: "M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1m0-15c3-2 6-2 10-1v15c-4-1-7-1-10 1m0-15v15",
  layers: "m12 3 10 5-10 5L2 8Zm-9 9 9 5 9-5M3 16l9 5 9-5",
  lungs:
    "M10 2v9l-3 3m7-12v9l3 3M8 7C5 5 2 12 2 17c0 4 3 3 7 1V8m7-1c3-2 6 5 6 10 0 4-3 3-7 1V8",
  check: "m5 12 4 4L19 6",
  practice:
    "M9 3H4a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V10M8 11l4 4L22 3",
  calculator:
    "M5 2h14v20H5ZM8 6h8M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M8 18h1m3 0h1m3 0h1",
  briefcase: "M8 6V3h8v3M3 7h18v14H3ZM3 12h18m-11 0v3h4v-3",
  graduation: "m2 8 10-5 10 5-10 5Zm4 2v6c3 3 9 3 12 0v-6m4-2v9",
  stethoscope:
    "M4 3H2v4a5 5 0 0 0 10 0V3h-2M7 12v4a5 5 0 0 0 10 0v-3m4-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  people:
    "M2 21v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2m3-7a5 5 0 0 1 4 5v2m-9-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm3-4a4 4 0 0 1 0 8",
  flask: "M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3m-7 12h10",
  drop: "M12 2c-3 5-7 9-7 13a7 7 0 0 0 14 0c0-4-4-8-7-13Z",
  heart: "M12 21 4 13a5 5 0 0 1 8-6 5 5 0 0 1 8 6Z",
  search: "M21 21l-6-6M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  back: "M20 12H4m6-6-6 6 6 6",
  chevron: "m9 5 7 7-7 7",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "m6 6 12 12M6 18 18 6",
  info: "M12 8h.01M12 11v6M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  clock: "M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  help: "M9 8a3 3 0 0 1 6 0c0 2-3 2-3 5m0 4h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  pulse: "M2 12h4l3-8 6 16 3-8h4",
  moon: "M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  lock: "M5 10h14v11H5ZM8 10V6a4 4 0 0 1 8 0v4m-4 5v2",
} as const;
export type IconName = keyof typeof paths;
export function Icon({
  name,
  size = 20,
  className,
  style,
}: {
  name: IconName;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path d={paths[name]} />
    </svg>
  );
}
