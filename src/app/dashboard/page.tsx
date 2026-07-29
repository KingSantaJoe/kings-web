import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import Link from "next/link";
import type { Metadata } from "next";
import {
  TrendingUp,
  ArrowUpRight,
  ShoppingCart,
  Package,
  Plus,
  Clock,
  Globe,
  Activity,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { hasFeature } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "King's Web CEO Dashboard — your storefront metrics at a glance.",
};


interface MetricCardProps {
  label:       string;
  value:       string;
  subtext:     string;
  icon:        React.ComponentType<{ className?: string }>;
  accent:      string;
  iconBg:      string;
  badge?:      string;
}

function MetricCard({ label, value, subtext, icon: Icon, accent, iconBg, badge }: MetricCardProps) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-gray-100 dark:border-white/10
                     bg-white dark:bg-white/5 shadow-sm dark:shadow-none backdrop-blur-sm p-6
                     hover:shadow-md dark:hover:bg-white/8 transition-all duration-300 group`}>
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl ${accent}`} aria-hidden="true" />

      <div className="relative flex items-start justify-between mb-4">
        <div className={`rounded-xl p-2.5 ${iconBg}`}>
          <Icon className="h-5 w-5" />
        </div>
        {badge && (
          <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <ArrowUpRight className="h-3 w-3" />{badge}
          </span>
        )}
      </div>

      <div className="relative">
        <p className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{value}</p>
        <p className="mt-1 text-sm font-medium text-gray-500 dark:text-slate-400">{label}</p>
        <p className="mt-0.5 text-xs text-gray-400 dark:text-slate-500">{subtext}</p>
      </div>
    </div>
  );
}


export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const cookieStore = await cookies();
  const activeStoreId = cookieStore.get("active-store-id")?.value;

  let tenant = null;
  if (activeStoreId) {
    tenant = await prisma.tenant.findFirst({
      where: { id: activeStoreId, ownerId: userId },
      select: { id: true, businessName: true, domain: true, status: true },
    });
  }
  
  if (!tenant) {
    tenant = await prisma.tenant.findFirst({
      where:  { ownerId: userId },
      orderBy: { createdAt: "asc" },
      select: { id: true, businessName: true, domain: true, status: true },
    });
  }

  const existingTenants = await prisma.tenant.findMany({
    where: { ownerId: userId },
    select: { plan: true }
  });
  const canCreateNew = existingTenants.length === 0 || existingTenants.some(t => hasFeature(t.plan, "multi_store"));

  const tenantId = tenant?.id;

  const [activeProducts, totalOrders, revenueAgg] = tenantId
    ? await Promise.all([
        prisma.product.count({ where: { tenantId, isAvailable: true, isHidden: false } }),
        prisma.order.count({ where: { tenantId, status: { in: ["confirmed", "fulfilled"] } } }),
        prisma.order.aggregate({ where: { tenantId, status: { in: ["confirmed", "fulfilled"] } }, _sum: { totalCost: true } }),
      ])
    : [0, 0, { _sum: { totalCost: null } }];

  const totalRevenue = Number(revenueAgg._sum?.totalCost ?? 0);

  // 5 most recent orders for the live activity feed
  const recentOrders = tenantId
    ? await prisma.order.findMany({
        where:   { tenantId },
        orderBy: { createdAt: "desc" },
        take:    5,
        select: { id: true, customerMobile: true, itemsJson: true, totalCost: true, status: true, createdAt: true },
      })
    : [];

  const hour      = new Date().getHours();
  const timeOfDay = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  const storeName = tenant?.businessName ?? "your store";

  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
  const baseDomain = process.env.NODE_ENV === 'production' ? 'kings-web-flax.vercel.app' : 'localhost:3000';
  const storeUrl = tenant ? `${protocol}://${tenant.domain}.${baseDomain}` : "#";
  const displayUrl = tenant ? `${tenant.domain}.${baseDomain}` : "";

  return (
    <div className="min-h-full">
      <div className="px-2 py-2 max-w-7xl mx-auto space-y-8">

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-slate-400 mb-1">Good {timeOfDay} 👋</p>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              Welcome back,{" "}
              <span className="text-indigo-600 dark:text-indigo-400">{storeName}</span>
            </h1>
            {tenant && (
              <a href={storeUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 mt-1 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors">
                <Globe className="h-3.5 w-3.5" />
                {displayUrl}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            <p className="mt-3 text-gray-500 dark:text-slate-400 text-sm">
              Here&apos;s how your storefront is performing today.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm
              ${tenant?.status === "active"
                ? "border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                : "border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400"}`}
            >
              <span className={`h-2 w-2 rounded-full animate-pulse ${tenant?.status === "active" ? "bg-emerald-500" : "bg-rose-500"}`} aria-hidden="true" />
              <span className="font-medium">{tenant?.status === "active" ? "Store Active" : "Store Suspended"}</span>
            </div>

            {canCreateNew ? (
              <Link
                href="/dashboard/new"
                id="new-storefront-link"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white
                           hover:bg-indigo-500 active:scale-[0.98] transition-all duration-200 shadow-md shadow-indigo-500/25"
              >
                <Plus className="h-4 w-4" />New Storefront
              </Link>
            ) : (
              <button
                disabled
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600/50 dark:bg-indigo-500/30 px-4 py-2 text-sm font-semibold text-white/70 cursor-not-allowed"
                title="Storefront limit reached. Upgrade to Empire to create more."
              >
                <Plus className="h-4 w-4" />New Storefront
                <span className="ml-1 inline-flex items-center rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">EMPIRE</span>
              </button>
            )}
          </div>
        </div>

        {!tenant ? (
          <div className="rounded-2xl border-2 border-dashed border-amber-200 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-500/5 px-6 py-8 text-center">
            <p className="text-amber-700 dark:text-amber-400 font-medium">No storefront found for your account.</p>
            <p className="text-gray-500 dark:text-slate-500 text-sm mt-1">
              <Link href="/dashboard/new" className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2">Create your first storefront</Link>{" "}
              to start seeing metrics here.
            </p>
          </div>
        ) : (
          <section aria-label="Key metrics">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <MetricCard label="Total Revenue"   value={`₦${totalRevenue.toLocaleString()}`} subtext="from confirmed & fulfilled orders" icon={TrendingUp}   accent="bg-emerald-500/5" iconBg="bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" badge="live" />
              <MetricCard label="Total Orders"    value={totalOrders.toLocaleString()}         subtext="paid orders on your storefront"    icon={ShoppingCart} accent="bg-indigo-500/5"  iconBg="bg-indigo-500/20 text-indigo-600 dark:text-indigo-400"   badge="live" />
              <MetricCard label="Active Products" value={activeProducts.toLocaleString()}      subtext="visible on your storefront"        icon={Package}      accent="bg-violet-500/5" iconBg="bg-violet-500/20 text-violet-600 dark:text-violet-400"   badge="live" />
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          <div className="lg:col-span-2 rounded-2xl border border-gray-100 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm dark:shadow-none backdrop-blur-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Activity className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
                Recent Activity
              </h2>
              <Link href="/dashboard/orders" className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors">
                View all orders →
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <ShoppingCart className="h-10 w-10 text-gray-200 dark:text-slate-700 mb-3" />
                <p className="text-sm text-gray-500 dark:text-slate-400">
                  Your recent activity will appear here once your store goes live!
                </p>
                <Link href="/dashboard/products/new" className="mt-4 text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 underline underline-offset-2 transition-colors">
                  Add your first product →
                </Link>
              </div>
            ) : (
              recentOrders.map((order) => {
                const items = Array.isArray(order.itemsJson) ? (order.itemsJson as Array<{ name?: string }>) : [];
                const productName = items[0]?.name ?? "a product";
                const diff  = Date.now() - new Date(order.createdAt).getTime();
                const mins  = Math.floor(diff / 60000);
                const timeAgo = mins < 1 ? "just now" : mins < 60 ? `${mins}m ago` : mins < 1440 ? `${Math.floor(mins / 60)}h ago` : `${Math.floor(mins / 1440)}d ago`;
                const isPaid = ["confirmed", "fulfilled"].includes(order.status);

                return (
                  <div key={order.id} className="flex items-center gap-4 py-3 border-b border-gray-50 dark:border-white/5 last:border-0">
                    <div className={`rounded-lg p-2 shrink-0 ${isPaid ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400"}`}>
                      <ShoppingCart className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-700 dark:text-slate-300">
                        <span className="font-medium text-gray-900 dark:text-white">New order</span>{" for "}
                        <span className="font-medium text-indigo-600 dark:text-indigo-300 truncate">{productName}</span>
                      </p>
                      <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
                        {order.customerMobile} · ₦{Number(order.totalCost).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500 shrink-0">
                      <Clock className="h-3 w-3" />{timeAgo}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="rounded-2xl border border-gray-100 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm dark:shadow-none backdrop-blur-sm p-6 flex flex-col gap-4">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">Quick Links</h2>

            {[
              { label: "Add a product",  href: "/dashboard/products/new", icon: Package,      color: "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400"   },
              { label: "View orders",    href: "/dashboard/orders",       icon: ShoppingCart, color: "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" },
              { label: "My products",    href: "/dashboard/products",     icon: Package,      color: "bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400"   },
            ].map(({ label, href, icon: Icon, color }) => (
              <Link key={href} href={href}
                className="flex items-center gap-3 rounded-xl border border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/3 px-4 py-3
                           hover:bg-indigo-50 dark:hover:bg-white/8 hover:border-indigo-100 dark:hover:border-indigo-500/30 transition-all duration-200 group"
              >
                <div className={`rounded-lg p-2 shrink-0 ${color}`}><Icon className="h-4 w-4" /></div>
                <span className="text-sm text-gray-600 dark:text-slate-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-gray-300 dark:text-slate-600 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 ml-auto transition-colors" />
              </Link>
            ))}

            {canCreateNew ? (
              <Link href="/dashboard/new"
                className="flex items-center gap-3 rounded-xl border border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/3 px-4 py-3
                           hover:bg-indigo-50 dark:hover:bg-white/8 hover:border-indigo-100 dark:hover:border-indigo-500/30 transition-all duration-200 group"
              >
                <div className="rounded-lg p-2 shrink-0 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400"><Globe className="h-4 w-4" /></div>
                <span className="text-sm text-gray-600 dark:text-slate-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">New storefront</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-gray-300 dark:text-slate-600 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 ml-auto transition-colors" />
              </Link>
            ) : (
              <div className="flex items-center gap-3 rounded-xl border border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/3 px-4 py-3 opacity-60 cursor-not-allowed" title="Storefront limit reached">
                <div className="rounded-lg p-2 shrink-0 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400"><Globe className="h-4 w-4" /></div>
                <span className="text-sm text-gray-600 dark:text-slate-300">New storefront</span>
                <span className="ml-auto inline-flex items-center rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">EMPIRE</span>
              </div>
            )}

            {tenant && (
              <div className="mt-auto pt-4 border-t border-gray-100 dark:border-white/10">
                <p className="text-xs text-gray-400 dark:text-slate-500 mb-1">Your storefront</p>
                <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 truncate">{displayUrl}</p>
              </div>
            )}
          </div>
        </div>

        <div className="relative rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/40 dark:to-purple-900/40 p-6 sm:p-8 overflow-hidden shadow-sm mt-6">
          <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-purple-500/20 dark:bg-purple-500/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-indigo-500/20 dark:bg-indigo-500/30 blur-3xl" />
          
          <div className="relative flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-white dark:bg-white/10 shadow-sm border border-indigo-100 dark:border-white/10 shrink-0">
              <Sparkles className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">King&apos;s Custom</h2>
                <span className="inline-flex items-center rounded-full bg-gradient-to-r from-amber-400 to-amber-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm uppercase tracking-wider">Premium</span>
              </div>
              <p className="mt-1.5 text-sm text-gray-700 dark:text-indigo-100/80 max-w-2xl">
                Need a bespoke, hand-coded storefront with advanced animations and custom logic? Our elite agency team can build a premium, tailored experience specifically for your brand.
              </p>
            </div>
            <a href="mailto:hello@kingsweb.com?subject=Custom Storefront Setup Request" className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-gray-900 dark:bg-white px-6 py-3 text-sm font-semibold text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 group">
              Request Setup
              <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}
