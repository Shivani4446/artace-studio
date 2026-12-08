"use client";

import StorefrontRetry from "@/components/shared/StorefrontRetry";

// The catalogue is temporarily unavailable (rate-limited / 5xx): show the
// self-retrying page rather than an empty collection.
export default function AtelierCollectionError({ reset }: { error: Error; reset: () => void }) {
  return (
    <StorefrontRetry
      reset={reset}
      title="The Atelier is taking a moment to open"
      backHref="/shop"
      backLabel="Browse the studio"
    />
  );
}
