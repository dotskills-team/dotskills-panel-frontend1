import { useId } from "react";
import { cn } from "@/lib/utils";

/** The assistant's mark: a robot head in champagne gold with glowing eyes. */
export function AiBotIcon({ className }: { className?: string }) {
  const gradientId = useId();

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={gradientId} x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#fde9b8" />
          <stop offset="1" stopColor="#e9b95c" />
        </linearGradient>
      </defs>
      {/* Antenna, head and ears */}
      <g fill={`url(#${gradientId})`}>
        <circle cx="12" cy="3.2" r="1.7" />
        <rect x="11.3" y="4" width="1.4" height="3.5" />
        <rect x="3.5" y="7" width="17" height="13.5" rx="4.5" />
        <rect x="1" y="11" width="1.8" height="5.5" rx="0.9" />
        <rect x="21.2" y="11" width="1.8" height="5.5" rx="0.9" />
      </g>
      {/* Visor, eyes and smile */}
      <rect x="5.8" y="9.3" width="12.4" height="8.9" rx="3" fill="#160c2e" />
      <circle cx="9.2" cy="12.8" r="1.5" fill="#67e8f9" />
      <circle cx="14.8" cy="12.8" r="1.5" fill="#67e8f9" />
      <path d="M9.8 15.8q2.2 1.4 4.4 0" fill="none" stroke="#67e8f9" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/** Dark glass orb with a gradient rim. `className` sets the size, `faceClassName` the rim width. */
export function AiOrb({
  className,
  faceClassName = "inset-[2px]",
  animated = false,
  children,
}: {
  className?: string;
  faceClassName?: string;
  animated?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span className={cn("relative flex shrink-0 items-center justify-center rounded-full", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 rounded-full bg-[conic-gradient(from_210deg,#8b5cf6,#ec4899,#f5c56b,#8b5cf6)]",
          animated && "animate-[spin_2.5s_linear_infinite] motion-reduce:animate-none",
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "absolute rounded-full bg-[radial-gradient(circle_at_30%_22%,#4c2a85_0%,#1c1038_45%,#0b0718_100%)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)]",
          faceClassName,
        )}
      />
      <span className="relative flex items-center justify-center text-white">{children}</span>
    </span>
  );
}
