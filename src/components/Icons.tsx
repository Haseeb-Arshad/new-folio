/** Six arms, like a snowflake seen from far enough away to be a star. */
export function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="mark" aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map((turn) => (
        <g key={turn} transform={`rotate(${turn} 16 16)`}>
          <path d="M16 13.2V4M13.6 6.2 16 8.6l2.4-2.4" />
        </g>
      ))}
    </svg>
  )
}

export const SunIcon = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="10" cy="10" r="3.4" />
    <path d="M10 2.4v1.8M10 15.8v1.8M2.4 10h1.8M15.8 10h1.8M4.6 4.6l1.3 1.3M14.1 14.1l1.3 1.3M4.6 15.4l1.3-1.3M14.1 5.9l1.3-1.3" />
  </svg>
)

export const MoonIcon = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M16.4 12.1A6.9 6.9 0 0 1 7.9 3.6a6.9 6.9 0 1 0 8.5 8.5z" />
  </svg>
)
