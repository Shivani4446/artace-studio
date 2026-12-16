"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronRight, Gift, Heart, LifeBuoy, Package } from "lucide-react";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { PROGRAM_NAME } from "@/lib/rewards/constants";
import type { DashboardOrder } from "@/utils/woocommerce-orders";

const RECENT_ORDERS_LIMIT = 3;

const formatCurrency = (value: string, currency: string) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return value;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency || "INR"} ${amount.toFixed(0)}`;
  }
};

const formatDate = (value: string) => {
  const parsed = new Date(value);
  if (!value || Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(parsed);
};

const statusLabel = (value: string) =>
  value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

// Colour by what the shopper should feel: done, moving, waiting, or a problem.
const statusClasses = (status: string) => {
  if (status === "completed") return "bg-[#eef7f0] text-[#116329]";
  if (status === "processing" || status === "on-hold") return "bg-[#fdf3e2] text-[#8a5a00]";
  if (status === "cancelled" || status === "failed" || status === "refunded") return "bg-[#f9ebe8] text-[#b42318]";
  return "bg-[#f1eee9] text-[#4a4540]";
};

const StatTile = ({
  href,
  icon: Icon,
  label,
  shortLabel,
  value,
  hint,
}: {
  href: string;
  icon: typeof Package;
  label: string;
  // Phones show three tiles side by side, so long labels get a short form.
  shortLabel?: string;
  value: string;
  hint: string;
}) => (
  <Link
    href={href}
    className="group flex min-w-0 flex-col items-start gap-2 rounded-[16px] border border-black/8 bg-white p-3 transition-colors hover:border-black/15 sm:flex-row sm:items-center sm:gap-3 sm:p-4"
  >
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f5f0e8] sm:h-10 sm:w-10">
      <Icon className="h-[18px] w-[18px] text-[#1f1f1f]" strokeWidth={1.8} />
    </div>
    <div className="w-full min-w-0 flex-1">
      <p className="truncate text-[12px] text-[#7a7368] sm:text-[12.5px]">
        <span className="sm:hidden">{shortLabel ?? label}</span>
        <span className="hidden sm:inline">{label}</span>
      </p>
      <p className="truncate font-display text-[20px] leading-tight text-[#1f1f1f] sm:text-[24px]">{value}</p>
      <p className="hidden truncate text-[12px] text-[#7a7368] sm:block">{hint}</p>
    </div>
    <ChevronRight className="hidden h-4 w-4 shrink-0 text-[#b0a99f] transition-transform group-hover:translate-x-0.5 sm:block" />
  </Link>
);

export default function DashboardOverview() {
  const { session, status } = useAuthSession();
  const { itemCount: savedCount, isHydrated: isWishlistReady } = useWishlist();
  const [orders, setOrders] = useState<DashboardOrder[] | null>(null);
  const [points, setPoints] = useState<number | null>(null);

  useEffect(() => {
    if (status !== "authenticated") return;
    let isActive = true;

    fetch("/api/orders", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : { orders: [] }))
      .then((payload: { orders?: DashboardOrder[] }) => {
        if (isActive) setOrders(payload.orders || []);
      })
      .catch(() => {
        if (isActive) setOrders([]);
      });

    fetch("/api/rewards/balance", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : { balance: 0 }))
      .then((payload: { balance?: number }) => {
        if (isActive) setPoints(typeof payload.balance === "number" ? payload.balance : 0);
      })
      .catch(() => {
        if (isActive) setPoints(0);
      });

    return () => {
      isActive = false;
    };
  }, [status]);

  const firstName = session?.user?.name?.split(" ")[0];
  const recentOrders = (orders ?? []).slice(0, RECENT_ORDERS_LIMIT);

  return (
    <div className="space-y-5">
      <h1 className="font-display text-[26px] leading-tight text-[#1f1f1f] md:text-[32px]">
        Good to see you{firstName ? `, ${firstName}` : ""}.
      </h1>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatTile
          href="/dashboard/orders"
          icon={Package}
          label="Orders"
          value={orders === null ? "…" : String(orders.length)}
          hint="Track status and details"
        />
        <StatTile
          href="/dashboard/rewards"
          icon={Gift}
          label={PROGRAM_NAME}
          shortLabel="Rewards"
          value={points === null ? "…" : `${points.toLocaleString("en-IN")} pts`}
          hint="Redeem at checkout"
        />
        <StatTile
          href="/wishlist"
          icon={Heart}
          label="Saved paintings"
          shortLabel="Saved"
          value={isWishlistReady ? String(savedCount) : "…"}
          hint="Your wishlist"
        />
      </div>

      <section className="rounded-[18px] border border-black/8 bg-white">
        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-4">
          <h2 className="text-[16px] font-semibold text-[#1f1f1f]">Recent orders</h2>
          {orders && orders.length > 0 ? (
            <Link
              href="/dashboard/orders"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-[#1f1f1f] hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </div>

        {orders === null ? (
          <div className="space-y-2 px-5 pb-5">
            {Array.from({ length: 2 }, (_, index) => (
              <div key={index} className="h-[60px] animate-pulse rounded-[12px] bg-black/[0.04]" />
            ))}
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="flex flex-col items-start gap-3 border-t border-black/8 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[14px] text-[#5b5b5b]">No orders yet. Your first painting is a few clicks away.</p>
            <Link
              href="/shop"
              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#1f1f1f] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-black"
            >
              Browse paintings <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-black/8 border-t border-black/8">
            {recentOrders.map((order) => {
              const itemNames = order.items.map((item) => item.name).join(", ");
              return (
                <li key={order.id}>
                  <Link
                    href="/dashboard/orders"
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-[#fcfaf7]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-[14px] font-semibold text-[#1f1f1f]">#{order.number}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${statusClasses(order.status)}`}>
                          {statusLabel(order.status)}
                        </span>
                        <span className="text-[12.5px] text-[#7a7368]">{formatDate(order.dateCreated)}</span>
                      </div>
                      {itemNames ? (
                        <p className="mt-0.5 truncate text-[13px] text-[#5b5b5b]">{itemNames}</p>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-[14px] font-semibold text-[#1f1f1f]">
                      {formatCurrency(order.total, order.currency)}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#b0a99f]" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="flex flex-col gap-3 rounded-[18px] border border-black/8 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <LifeBuoy className="mt-0.5 h-5 w-5 shrink-0 text-[#1f1f1f]" strokeWidth={1.8} />
          <div>
            <p className="text-[14px] font-semibold text-[#1f1f1f]">Need help with an order?</p>
            <p className="text-[13px] text-[#5b5b5b]">Shipping, payments or a custom commission, we&apos;re here.</p>
          </div>
        </div>
        <Link
          href="/contact-us"
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-[10px] border border-black/15 px-4 text-[13.5px] font-semibold text-[#1f1f1f] transition-colors hover:bg-[#f5f0e8]"
        >
          Contact support
        </Link>
      </div>
    </div>
  );
}
