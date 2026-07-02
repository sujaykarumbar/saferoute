import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size = 18) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export const CategoryIcon = ({
  category,
  size = 18,
  ...props
}: IconProps & { category: string }) => {
  const common = base(size);
  switch (category) {
    case "pothole":
      return (
        <svg {...common} {...props}>
          <ellipse cx="12" cy="14" rx="7" ry="4" />
          <path d="M5 14c0-2 3-4 7-4s7 2 7 4" />
        </svg>
      );
    case "accident":
      return (
        <svg {...common} {...props}>
          <path d="M10 17h4V5H2v12h3" />
          <path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5" />
          <path d="M14 17h2" />
          <circle cx="7.5" cy="17.5" r="2.5" />
          <circle cx="17.5" cy="17.5" r="2.5" />
          <path d="M6 10h4M8 8v4" />
        </svg>
      );
    case "flood":
      return (
        <svg {...common} {...props}>
          <path d="M2 12c2 2 4 2 6 0s4-2 6 0 4 2 6 0 4-2 6 0" />
          <path d="M2 18c2 2 4 2 6 0s4-2 6 0 4 2 6 0 4-2 6 0" />
        </svg>
      );
    case "poor-lighting":
      return (
        <svg {...common} {...props}>
          <path d="M9 18h6" />
          <path d="M10 22h4" />
          <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2v.3h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z" />
        </svg>
      );
    case "road-block":
      return (
        <svg {...common} {...props}>
          <rect x="3" y="10" width="18" height="6" rx="1" />
          <path d="M7 10v6M11 10v6M15 10v6M19 10v6" />
        </svg>
      );
    case "stray-dogs":
      return (
        <svg {...common} {...props}>
          <path d="M10 5.5a3.5 3.5 0 0 1 4 0" />
          <path d="M17 9c0 3-2 4-2 7h-2l-1-2-1 2H9c0-3-2-4-2-7a5 5 0 0 1 10 0z" />
          <circle cx="13" cy="11" r=".5" fill="currentColor" />
          <path d="M11 13h2" />
        </svg>
      );
    case "open-drain":
      return (
        <svg {...common} {...props}>
          <rect x="3" y="10" width="18" height="6" />
          <path d="M3 13h18" />
          <path d="M7 10v6M11 10v6M15 10v6" />
        </svg>
      );
    case "construction":
      return (
        <svg {...common} {...props}>
          <path d="M2 18h20" />
          <path d="M4 18l2-7h4l2 7" />
          <path d="M14 18l1-7h4l1 7" />
          <path d="M9 7l-2-3h4l2 3" />
        </svg>
      );
    case "broken-signal":
      return (
        <svg {...common} {...props}>
          <rect x="7" y="3" width="10" height="18" rx="2" />
          <circle cx="12" cy="13" r="2" />
          <path d="M12 7v.5" />
          <path d="M19 5l-2 2M5 5l2 2" />
        </svg>
      );
    case "garbage":
      return (
        <svg {...common} {...props}>
          <path d="M3 6h18l-2 13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L3 6z" />
          <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <path d="M10 11v6M14 11v6" />
        </svg>
      );
    case "fallen-tree":
      return (
        <svg {...common} {...props}>
          <path d="M3 18h18" />
          <path d="M5 18l2-3 3 1 2-2 3 1 2-2 3 1 1-2" />
          <path d="M19 4l1 1-2 2-1-1z" />
        </svg>
      );
    case "unsafe-area":
      return (
        <svg {...common} {...props}>
          <path d="M10.3 3.86a2 2 0 0 1 3.4 0l7.6 13.2A2 2 0 0 1 19.6 20H4.4a2 2 0 0 1-1.7-2.94z" />
          <path d="M12 9v4" />
          <circle cx="12" cy="16" r=".5" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg {...common} {...props}>
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
};

export const WeatherIcon = ({
  condition,
  size = 18,
  ...props
}: IconProps & { condition: string }) => {
  const common = base(size);
  const c = condition.toLowerCase();
  if (c.includes("rain")) {
    return (
      <svg {...common} {...props}>
        <path d="M16 14a4 4 0 0 0 0-8 6 6 0 0 0-11.4 2A4 4 0 0 0 5 16" />
        <path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2" />
      </svg>
    );
  }
  if (c.includes("cloud") || c.includes("overcast")) {
    return (
      <svg {...common} {...props}>
        <path d="M17.5 19a4.5 4.5 0 0 0 0-9 6 6 0 0 0-11.4-1A5 5 0 0 0 6 19z" />
      </svg>
    );
  }
  if (c.includes("clear") || c.includes("sun")) {
    return (
      <svg {...common} {...props}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    );
  }
  return (
    <svg {...common} {...props}>
      <path d="M16 14a4 4 0 0 0 0-8 6 6 0 0 0-11.4 2A4 4 0 0 0 5 16" />
    </svg>
  );
};

export const RouteTypeIcon = ({ type, size = 18, ...props }: IconProps & { type: string }) => {
  const common = base(size);
  if (type === "fastest") {
    return (
      <svg {...common} {...props}>
        <path d="M13 2L3 14h7l-1 8 10-12h-7z" />
      </svg>
    );
  }
  if (type === "safest") {
    return (
      <svg {...common} {...props}>
        <path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    );
  }
  return (
    <svg {...common} {...props}>
      <path d="M3 6h18" />
      <path d="M3 12h18" />
      <path d="M3 18h18" />
    </svg>
  );
};

export const FavoriteIcon = ({ label, size = 18, ...props }: IconProps & { label: string }) => {
  const common = base(size);
  const l = label.toLowerCase();
  if (l.includes("home")) {
    return (
      <svg {...common} {...props}>
        <path d="M3 10l9-7 9 7v10a2 2 0 0 1-2 2h-4v-7h-6v7H5a2 2 0 0 1-2-2z" />
      </svg>
    );
  }
  if (l.includes("office")) {
    return (
      <svg {...common} {...props}>
        <rect x="3" y="4" width="18" height="18" />
        <path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01M9 16h.01M15 16h.01" />
      </svg>
    );
  }
  if (l.includes("college") || l.includes("school")) {
    return (
      <svg {...common} {...props}>
        <path d="M22 10L12 4 2 10l10 6 10-6z" />
        <path d="M6 12v5c0 1 3 3 6 3s6-2 6-3v-5" />
      </svg>
    );
  }
  if (l.includes("gym")) {
    return (
      <svg {...common} {...props}>
        <path d="M6 5v14M18 5v14" />
        <path d="M3 8v8M21 8v8" />
        <path d="M6 12h12" />
      </svg>
    );
  }
  return (
    <svg {...common} {...props}>
      <path d="M12 21s-7-4.5-7-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.5-7 11-7 11z" />
      <circle cx="12" cy="10" r="2" />
    </svg>
  );
};

export const EventIcon = ({ size = 18, ...props }: IconProps) => {
  const common = base(size);
  return (
    <svg {...common} {...props}>
      <path d="M3 12l4-7 4 7-4 7z" />
      <path d="M21 12l-4-7-4 7 4 7z" />
      <path d="M7 12h10" />
    </svg>
  );
};