"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";
import { MIN_REDEMPTION_POINTS, POINT_VALUE_INR } from "@/lib/rewards/constants";
import { rupees } from "@/lib/rewards/content";

const primary = "app-press inline-flex min-h-[54px] items-center justify-center rounded-[12px] bg-[#7b1e2b] px-7 text-[16px] font-semibold text-white transition-colors hover:bg-[#611520] max-sm:w-full";
const secondary = "app-press inline-flex min-h-[54px] items-center justify-center rounded-[12px] border-2 border-[#2a1508] px-6 text-[16px] font-semibold transition-colors hover:bg-[#2a1508] hover:text-white max-sm:w-full";

/** Hero actions. Members see their real balance first. */
export default function RewardsAccount() {
  const { status } = useAuthSession();
  const signedIn = status === "authenticated";
  const [balance, setBalance] = useState<number | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    fetch("/api/rewards/balance")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { balance?: number } | null) => {
        if (active && typeof data?.balance === "number") setBalance(data.balance);
      })
      .catch(() => {
        // Balance unavailable: the link to the full history still works.
      });
    return () => {
      active = false;
    };
  }, [signedIn]);

  return (
    <div className="mt-8">
      {signedIn && balance !== null && (
        <div role="status" className="mb-6 border-l-4 border-[#7b1e2b] pl-4">
          <div className="font-display text-[28px] leading-tight md:text-[34px]">You have {balance.toLocaleString("en-IN")} points</div>
          <div className="mt-1 text-[16px]">
            {balance >= MIN_REDEMPTION_POINTS
              ? `That's ${rupees(balance * POINT_VALUE_INR)} off your next order.`
              : `${MIN_REDEMPTION_POINTS - balance} more and you can use them.`}
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <Link href="/shop" className={primary}>Shop paintings</Link>
        <Link href="/dashboard/rewards" className={secondary}>{signedIn ? "See my points history" : "Sign in to see my points"}</Link>
      </div>
      {status === "unauthenticated" && (
        <p className="mt-4 text-[15px]">
          New here?{" "}
          <Link href={`/signup?callbackUrl=${encodeURIComponent("/dashboard/rewards")}`} className="font-semibold underline underline-offset-4">
            Create a free account
          </Link>
        </p>
      )}
    </div>
  );
}
