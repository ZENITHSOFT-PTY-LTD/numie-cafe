import Link from "next/link";
import { Logo } from "./Logo";
import { InstagramLink } from "./InstagramLink";
import { MobileMenu } from "./MobileMenu";

const nav = [
  { href: "/menu", label: "Menu" },
  { href: "/gallery", label: "Gallery" },
  { href: "/news", label: "News" },
  { href: "/careers", label: "Careers" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-20 bg-brand text-white shadow-sm">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
        <Link href="/" aria-label="Numie Cafe home" className="shrink-0">
          <Logo className="h-10 w-auto sm:h-12" />
        </Link>
        <nav className="ml-auto hidden items-center gap-4 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-2 text-sm font-medium hover:bg-white/15"
            >
              {item.label}
            </Link>
          ))}
          <InstagramLink className="rounded-full p-2 hover:bg-white/15" />
        </nav>
        <div className="flex items-center gap-1">
          <MobileMenu
            links={nav}
            extras={
              <>
                <InstagramLink showLabel className="flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-white/15" />
                <span className="ml-auto" />
              </>
            }
          />
        </div>
      </div>
    </header>
  );
}
