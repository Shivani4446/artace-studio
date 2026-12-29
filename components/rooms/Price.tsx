"use client";

import { useCurrency } from "@/components/currency/CurrencyProvider";

/** An INR amount in the shopper's chosen currency. */
export default function Price({ amount }: { amount: number }) {
  const { formatPrice } = useCurrency();
  return <>{formatPrice(amount)}</>;
}
