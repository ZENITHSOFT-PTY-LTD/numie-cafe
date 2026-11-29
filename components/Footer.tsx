import Link from "next/link";
import { cacheLife } from "next/cache";
import { DAYS, store } from "@/config/store";
import { formatTime } from "@/lib/fulfillment";
import { InstagramLink } from "./InstagramLink";

export function Footer() {
  const { contact } = store;
  return (
    <footer className="mt-auto bg-hero text-white">
      <div className="mx-auto grid grid-cols-1 max-w-6xl gap-8 px-4 py-10 text-sm sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold tracking-wide">NUMIE CAFE</p>
          <p className="mt-2 text-white/85">{contact.location}</p>
          <p className="text-white/85">{contact.address}</p>
          <a
            className="mt-2 inline-block text-white/85 underline hover:text-white"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Numie Cafe, ${contact.address}`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get directions
          </a>
          <InstagramLink
            showLabel
            className="mt-4 flex w-fit items-center gap-2 text-white/85 hover:text-white"
          />
        </div>
        <div>
          <p className="font-semibold">Opening hours</p>
          <table className="mt-2 text-white/85">
            <tbody>
              {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                const h = store.hours[d];
                return (
                  <tr key={d}>
                    <td className="pr-4">{DAYS[d]}</td>
                    <td>{h ? `${formatTime(h.open)} – ${formatTime(h.close)}` : "Closed"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div>
          <p className="font-semibold">Order ahead</p>
          <p className="mt-2 text-white/85">Same-day pickup during opening hours.</p>
          <p className="text-white/85">Catering: order {store.catering.leadDays}+ days ahead.</p>
          {(contact.phone || contact.email) && (
            <>
              <p className="mt-4 font-semibold">Contact</p>
              {contact.phone && (
                <p className="mt-2">
                  <a className="text-white/85 hover:text-white" href={`tel:${contact.phone.replace(/\s/g, "")}`}>
                    {contact.phone}
                  </a>
                </p>
              )}
              {contact.email && (
                <p>
                  <a className="text-white/85 hover:text-white" href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                </p>
              )}
            </>
          )}
        </div>
      </div>
      <div className="border-t border-white/20">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 text-xs text-white/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CopyrightYear /> {store.legalName}
            {store.abn && ` · ABN ${store.abn}`}
          </p>
          <nav aria-label="Policies" className="flex flex-wrap gap-x-4 gap-y-1">
            {policyLinks.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-white hover:underline">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}

const policyLinks = [
  { href: "/orders", label: "My orders" },
  { href: "/careers", label: "Careers" },
  { href: "/policies/terms", label: "Terms" },
  { href: "/policies/refunds", label: "Refunds" },
  { href: "/policies/privacy", label: "Privacy" },
  { href: "/policies/cookies", label: "Cookies" },
  { href: "/policies/allergens", label: "Allergens" },
  { href: "/policies/accessibility", label: "Accessibility" },
];

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
