import Link from "next/link";
import { Logo } from "./Logo";
import { CartButton } from "./cart/CartButton";
import { InstagramLink } from "./InstagramLink";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "./MobileMenu";
import { OrdersNavLink } from "./OrdersNavLink";

const nav = [
  { href: "/menu", label: "Menu" },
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
          <OrdersNavLink className="rounded-full px-3 py-2 text-sm font-medium hover:bg-white/15" />
          <InstagramLink className="rounded-full p-2 hover:bg-white/15" />
          <ThemeToggle />
        </nav>
        <div className="flex items-center gap-1">
          <CartButton />
          <MobileMenu
            links={nav}
            extraLinks={
              <OrdersNavLink className="rounded-lg px-3 py-3 text-base font-medium hover:bg-white/15" />
            }
            extras={
              <>
                <InstagramLink showLabel className="flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-white/15" />
                <span className="ml-auto" />
                <ThemeToggle />
              </>
            }
          />
        </div>
      </div>
    </header>
  );
}
