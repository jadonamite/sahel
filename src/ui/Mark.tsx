// Sun low behind three bands of dust.
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <circle cx="16" cy="15" r="9" fill="#f5b700" />
      <rect x="3" y="17" width="26" height="2.5" rx="1.25" fill="currentColor" />
      <rect x="6" y="21.5" width="20" height="2.5" rx="1.25" fill="currentColor" />
      <rect x="9" y="26" width="14" height="2.5" rx="1.25" fill="currentColor" opacity="0.55" />
    </svg>
  );
}
