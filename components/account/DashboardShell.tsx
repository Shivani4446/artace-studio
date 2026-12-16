"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Gift,
  Handshake,
  LayoutGrid,
  LifeBuoy,
  Package,
  type LucideIcon,
  UserRound,
  IdCard,
} from "lucide-react";
import LogoutButton from "@/components/auth/LogoutButton";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";

type NavItem = { href: string; label: string; icon: LucideIcon };

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid },
  { href: "/dashboard/orders", label: "Orders", icon: Package },
  { href: "/dashboard/rewards", label: "Rewards", icon: Gift },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  { href: "/dashboard/details", label: "Details", icon: IdCard },
  { href: "/dashboard/affiliate", label: "Affiliate", icon: Handshake },
  { href: "/contact-us", label: "Support", icon: LifeBuoy },
];

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "A";

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, status } = useAuthSession();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname || "/dashboard")}`);
    }
  }, [pathname, router, status]);

  const name = session?.user?.name || "";
  const email = session?.user?.email || session?.user?.username || "";
  const isLoading = status === "loading";

  const identity = (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1f1f1f] text-[15px] font-semibold text-white">
        {isLoading ? "" : getInitials(name || email)}
      </div>
      <div className="min-w-0">
        <p className="truncate font-display text-[19px] leading-tight text-[#1f1f1f]">
          {isLoading ? "Loading..." : name || "Your account"}
        </p>
        {email ? <p className="truncate text-[13px] text-[#7a7368]">{email}</p> : null}
      </div>
    </div>
  );

  return (
    <main className="bg-[#fcfaf7] px-4 pb-8 pt-5 sm:px-6 md:px-10 md:pb-12 md:pt-8">
      <div className="mx-auto max-w-[1280px]">
        {/* Phones and tablets: identity row + swipeable tabs, so content starts near the top. */}
        <div className="lg:hidden">
          <div className="flex items-center justify-between gap-3">
            {identity}
            <LogoutButton
              label="Log out"
              className="inline-flex h-10 shrink-0 items-center rounded-full border border-black/10 px-4 text-[13px] font-medium text-[#1f1f1f] transition-colors hover:bg-[#f5f0e8]"
            />
          </div>
          <nav
            aria-label="Account sections"
            className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
          >
            {navItems.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13.5px] font-medium transition-colors ${
                    isActive
                      ? "bg-[#1f1f1f] text-white"
                      : "border border-black/10 bg-white text-[#2c2c2c] hover:bg-[#f3eee6]"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-5 grid gap-6 lg:mt-0 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
          {/* Desktop: slim sticky sidebar. */}
          <aside className="hidden h-fit rounded-[18px] border border-black/8 bg-white p-4 lg:sticky lg:top-28 lg:block">
            <div className="px-1 pb-4">{identity}</div>
            <nav aria-label="Account sections" className="space-y-0.5 border-t border-black/8 pt-3">
              {navItems.map(({ href, label, icon: Icon }) => {
                const isActive = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex h-10 items-center gap-2.5 rounded-[10px] px-3 text-[14px] font-medium transition-colors ${
                      isActive
                        ? "bg-[#1f1f1f] text-white"
                        : "text-[#2c2c2c] hover:bg-[#f3eee6]"
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                    {label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-3 border-t border-black/8 pt-3">
              <LogoutButton
                label="Log out"
                className="flex h-10 w-full items-center gap-2.5 rounded-[10px] px-3 text-[14px] font-medium text-[#7a7368] transition-colors hover:bg-[#f3eee6] hover:text-[#1f1f1f]"
              />
            </div>
          </aside>

          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </main>
  );
}
