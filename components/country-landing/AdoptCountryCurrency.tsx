"use client";

import { useEffect } from "react";
import { useCurrency } from "@/components/currency/CurrencyProvider";
import { CURRENCY_COOKIE_NAME } from "@/lib/currency/cookie";
import type { CurrencyCode } from "@/lib/currency/types";

/**
 * A visitor landing on a country page sees prices in that country's
 * currency. If they haven't picked a currency themselves yet, the rest of
 * the site (nav switcher, product pages, cart) follows suit. An explicit
 * earlier choice is never overridden.
 *
 * This effect runs before CurrencyProvider's own mount effect (children's
 * effects run first), so the provider then reads the cookie written here.
 */
export default function AdoptCountryCurrency({ currency }: { currency: CurrencyCode }) {
  const { setCurrency } = useCurrency();

  useEffect(() => {
    const chosen = document.cookie.split("; ").some((row) => row.startsWith(`${CURRENCY_COOKIE_NAME}=`));
    if (!chosen) setCurrency(currency);
  }, [currency, setCurrency]);

  return null;
}
