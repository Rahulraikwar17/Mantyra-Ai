// Mantyra AI logo mark. Colors switch with Tailwind's `dark:` variant, so it
// stays clearly visible on both the light (cream) and dark sidebar themes.
// Pass `title` only when the logo is used alone (no visible "mantyra" text next to it).
export default function MantyraLogo({ className = "size-9", title }) {
  const decorative = !title;

  return (
    <svg
      aria-hidden={decorative ? "true" : undefined}
      aria-label={decorative ? undefined : title}
      className={className}
      fill="none"
      focusable="false"
      role={decorative ? undefined : "img"}
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 200 200"
    >
      {/* antennae + folded forelegs */}
      <g className="stroke-emerald-950 dark:stroke-emerald-50" strokeWidth="9">
        <path d="M86 74 Q78 40 52 28" />
        <path d="M114 74 Q122 40 148 28" />
        <path d="M70 160 L100 190 L130 160" strokeWidth="11" />
      </g>

      {/* antenna nodes */}
      <circle className="fill-lime-300 stroke-emerald-950 dark:stroke-emerald-50" cx="52" cy="28" r="9" strokeWidth="5" />
      <circle className="fill-lime-300 stroke-emerald-950 dark:stroke-emerald-50" cx="148" cy="28" r="9" strokeWidth="5" />

      {/* head */}
      <path
        className="fill-emerald-600 stroke-emerald-600 dark:fill-emerald-400 dark:stroke-emerald-400"
        d="M100 150 L46 88 Q40 76 54 74 L146 74 Q160 76 154 88 Z"
        strokeWidth="2"
      />

      {/* eyes */}
      <ellipse className="fill-emerald-950" cx="71" cy="92" rx="15" ry="20" transform="rotate(-18 71 92)" />
      <ellipse className="fill-emerald-950" cx="129" cy="92" rx="15" ry="20" transform="rotate(18 129 92)" />
      <circle className="fill-lime-300" cx="66" cy="85" r="5" />
      <circle className="fill-lime-300" cx="134" cy="85" r="5" />
    </svg>
  );
}