"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { formatInr } from "@/lib/gift-cards/designs";

type Result = { found: boolean; remainingBalance: number } | "error";

const GiftCardBalanceChecker = () => {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const handleCheck = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = code.trim().toUpperCase();
    if (!normalized) return;
    setIsChecking(true);
    try {
      const response = await fetch(`/api/gift-cards/balance?code=${encodeURIComponent(normalized)}`);
      if (!response.ok) throw new Error("Balance check failed");
      setResult(await response.json());
    } catch {
      setResult("error");
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <form onSubmit={handleCheck} className="rounded-[20px] bg-white p-5 md:p-7">
      <label className="flex flex-col gap-2 text-[14px] font-medium text-[#313131]">
        Gift card code
        <input
          type="text"
          value={code}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => {
            setCode(event.target.value);
            setResult(null);
          }}
          placeholder="ARTACE-XXXX-XXXX-XXXX"
          className="min-h-[50px] w-full rounded-[12px] border border-black/20 px-4 text-[16px] uppercase outline-none focus:border-[#1a1a1a] focus:ring-2 focus:ring-[#1a1a1a]/15"
        />
      </label>
      <button
        type="submit"
        disabled={isChecking || !code.trim()}
        className="app-press mt-3 min-h-[50px] w-full rounded-[12px] border border-black/25 px-5 text-[15px] font-semibold text-[#1f1f1f] transition-colors hover:border-black/60 disabled:opacity-60"
      >
        {isChecking ? "Checking..." : "Check balance"}
      </button>
      <div role="status" className="text-[15px] leading-relaxed text-[#444]">
        {result === "error" ? (
          <span className="mt-4 block">We couldn&apos;t check that just now. Please try again.</span>
        ) : result?.found ? (
          <span className="mt-4 block">
            Remaining balance: <strong className="text-[#1f1f1f]">{formatInr(result.remainingBalance)}</strong>.{" "}
            <Link href="/shop" className="underline underline-offset-2">Find something to spend it on</Link>
          </span>
        ) : result ? (
          <span className="mt-4 block">That code wasn&apos;t found or has no remaining balance.</span>
        ) : null}
      </div>
    </form>
  );
};

export default GiftCardBalanceChecker;
