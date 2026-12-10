export function VorqelMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <g transform="translate(5, 7.76)">
        <path d="M0 0H22.72V56.768L7.936 84.48H0Z" fill="currentColor" />
        <path
          d="M19.136 84.48L33.92 56.768C58.624 38.016 63.616 18.176 68.16 0H89.856C81.856 32 56.32 84.48 23.616 84.48Z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}
