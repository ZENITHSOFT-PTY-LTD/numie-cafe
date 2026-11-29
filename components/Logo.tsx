import Image from "next/image";

export function Logo({ className }: { className?: string }) {
  return (
    <Image
      src="/logo.png"
      alt="Numie Cafe"
      width={1102}
      height={582}
      sizes="120px"
      priority
      className={className}
    />
  );
}
