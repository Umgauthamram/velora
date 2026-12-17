export function VeloraLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <polygon points="4,5 12.5,5 16,21 12.5,27" fill="#00B0AB" />
      <polygon points="28,5 19.5,5 12.5,27 19.5,27" fill="#115E6E" />
    </svg>
  );
}
