import type { ReactNode } from "react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Settings,
  Globe,
  Crown,
  Zap,
  Shield,
  Rocket
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StoreSwitcher } from "@/components/StoreSwitcher";


const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard",          icon: LayoutDashboard },
  { label: "Products",  href: "/dashboard/products", icon: Package          },
  { label: "Orders",    href: "/dashboard/orders",   icon: ShoppingCart     },
  { label: "Settings",  href: "/dashboard/settings", icon: Settings         },
] as const;


interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const stores = await prisma.tenant.findMany({
    where: { ownerId: userId },
    select: { id: true, businessName: true, domain: true, plan: true },
    orderBy: { createdAt: "asc" },
  });

  const cookieStore = await cookies();
  const activeStoreId = cookieStore.get("active-store-id")?.value;

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-[#0a0f1e]">
      <aside className="w-64 shrink-0 bg-white dark:bg-[#0d1224] border-r border-gray-100 dark:border-white/5 flex flex-col">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-white/5">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Globe className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
              King&apos;s&nbsp;<span className="text-indigo-600 dark:text-indigo-400">Web</span>
            </span>
          </Link>
        </div>

        <StoreSwitcher stores={stores} activeStoreId={activeStoreId} />

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Dashboard navigation">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium
                         text-gray-600 dark:text-slate-400
                         hover:bg-indigo-50 dark:hover:bg-indigo-500/10
                         hover:text-indigo-700 dark:hover:text-indigo-300
                         transition-colors group"
            >
              <Icon className="h-5 w-5 text-gray-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-gray-100 dark:border-white/5 flex items-center gap-3">
          <UserButton afterSignOutUrl="/" />
          <span className="text-sm text-gray-500 dark:text-slate-500 truncate flex-1">My Account</span>
          <ThemeToggle />
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white dark:bg-[#0d1224] border-b border-gray-100 dark:border-white/5 flex items-center px-8 gap-4 shrink-0">
          <div className="flex-1 flex items-center gap-4">
          </div>
          
          <div className="flex items-center gap-4">
            {activeStoreId && (() => {
              const activeStore = stores.find(s => s.id === activeStoreId);
              if (activeStore) {
                const plan = activeStore.plan;
                const isHustle = plan === "hustle";
                
                const TIER_STYLES: Record<string, { label: string, icon: any, colors: string }> = {
                  hustle: { label: "HUSTLE", icon: Rocket, colors: "border-gray-200 dark:border-white/10 bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400" },
                  startup: { label: "STARTUP", icon: Zap, colors: "border-emerald-500/30 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.2)] text-emerald-600 dark:text-emerald-400" },
                  premium: { label: "PRO", icon: Crown, colors: "border-indigo-500/30 bg-indigo-500/10 shadow-[0_0_15px_rgba(99,102,241,0.2)] text-indigo-600 dark:text-indigo-400" },
                  empire: { label: "EMPIRE", icon: Shield, colors: "border-fuchsia-500/30 bg-gradient-to-r from-fuchsia-500/10 to-purple-500/10 shadow-[0_0_15px_rgba(217,70,239,0.2)] text-fuchsia-600 dark:text-fuchsia-400" }
                };
                
                const style = TIER_STYLES[plan] || TIER_STYLES.hustle;
                const Icon = style.icon;

                return (
                  <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border shadow-sm transition-all duration-300 ${style.colors}`}>
                    {!isHustle && <Icon className="w-3.5 h-3.5 fill-current opacity-80" />}
                    {isHustle && <Icon className="w-3.5 h-3.5 opacity-60" />}
                    <span className="text-[10px] font-black tracking-widest leading-none mt-[1px]">{style.label}</span>
                  </div>
                );
              }
              return null;
            })()}
            <ThemeToggle />
            <UserButton afterSignOutUrl="/" />
          </div>
        </header>

        <div className="flex-1 p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
