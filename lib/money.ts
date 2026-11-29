import { store } from "@/config/store";

export function formatMoney(amount: number, currency: string = store.currency) {
  return new Intl.NumberFormat(store.locale, {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amount / 100);
}
