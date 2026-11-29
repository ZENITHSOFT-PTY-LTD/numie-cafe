import { store } from "@/config/store";

export function InstagramIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function InstagramLink({
  className,
  showLabel = false,
  size,
}: {
  className?: string;
  showLabel?: boolean;
  size?: number;
}) {
  return (
    <a
      href={store.social.instagram}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={showLabel ? undefined : "Numie Cafe on Instagram"}
      className={className}
    >
      <InstagramIcon size={size} />
      {showLabel && <span>@numiecafe</span>}
    </a>
  );
}
