import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your orders",
  robots: { index: false, follow: false },
};

export default function OrdersLayout({ children }: LayoutProps<"/orders">) {
  return <div className="mx-auto max-w-2xl px-4 py-12">{children}</div>;
}
