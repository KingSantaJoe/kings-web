import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import Link from "next/link";
import type { Metadata } from "next";
import { ShoppingBag, ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Orders",
  description: "View all orders placed on your storefront.",
};


// itemsJson is stored as a JSON array: [{productId, name, qty, unitPrice, reference}]
interface OrderItem {
  productId?: string | null;
  name?:      string;
  qty?:       number;
  unitPrice?: number;
  reference?: string;
}


async function getTenantOrders(userId: string) {
  const cookieStore = await cookies();
  const activeStoreId = cookieStore.get("active-store-id")?.value;

  let tenant = null;
  if (activeStoreId) {
    tenant = await prisma.tenant.findFirst({
      where: { id: activeStoreId, ownerId: userId },
      select: { id: true, businessName: true, domain: true },
    });
  }

  if (!tenant) {
    tenant = await prisma.tenant.findFirst({
      where:  { ownerId: userId },
      orderBy: { createdAt: "asc" },
      select: { id: true, businessName: true, domain: true },
    });
  }

  if (!tenant) return { tenant: null, orders: [] };

  const orders = await prisma.order.findMany({
    where:   { tenantId: tenant.id },
    orderBy: { createdAt: "desc" },
    select: {
      id:             true,
      customerMobile: true,   // stores buyer email as placeholder
      itemsJson:      true,
      totalCost:      true,
      status:         true,
      createdAt:      true,
    },
  });

  return { tenant, orders };
}


function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    confirmed: { label: "Paid",      className: "bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 ring-emerald-200 dark:ring-emerald-500/30" },
    fulfilled: { label: "Fulfilled", className: "bg-indigo-50 dark:bg-indigo-500/20  text-indigo-700 dark:text-indigo-400  ring-indigo-200 dark:ring-indigo-500/30"  },
    pending:   { label: "Pending",   className: "bg-amber-50 dark:bg-amber-500/20   text-amber-700 dark:text-amber-400   ring-amber-200 dark:ring-amber-500/30"   },
    cancelled: { label: "Cancelled", className: "bg-rose-50 dark:bg-rose-500/20    text-rose-700 dark:text-rose-400    ring-rose-200 dark:ring-rose-500/30"    },
  };

  const { label, className } = map[status] ?? { label: status, className: "bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-slate-400 ring-gray-200 dark:ring-white/20" };

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${className}`}>
      {label}
    </span>
  );
}


export default async function OrdersPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { tenant, orders } = await getTenantOrders(userId);

  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
  const baseDomain = process.env.NODE_ENV === 'production' ? 'kings-web-flax.vercel.app' : 'localhost:3000';
  const storeUrl = tenant ? `${protocol}://${tenant.domain}.${baseDomain}` : "#";
  const displayUrl = tenant ? `${tenant.domain}.${baseDomain}` : "";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Orders</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
            {tenant
              ? `${orders.length} order${orders.length !== 1 ? "s" : ""} for ${tenant.businessName}`
              : "No storefront found — create one first."}
          </p>
        </div>

        {tenant && (
          <a
            href={storeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-white/10 px-4 py-2.5 text-sm font-medium
                       text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-white/5 hover:border-gray-300 dark:hover:border-white/20 transition-all duration-200 self-start sm:self-auto"
          >
            View Storefront
            <ArrowUpRight className="h-4 w-4" />
          </a>
        )}
      </div>

      {!tenant && (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 py-20 text-center">
          <ShoppingBag className="h-12 w-12 text-gray-300 dark:text-slate-600 mb-4" />
          <h2 className="text-lg font-semibold text-gray-700 dark:text-slate-300">No storefront found</h2>
          <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">You need a storefront before you can receive orders.</p>
          <Link
            href="/dashboard/new"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-500/20"
          >
            Create Storefront
          </Link>
        </div>
      )}

      {tenant && orders.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 py-20 text-center">
          <ShoppingBag className="h-12 w-12 text-gray-300 dark:text-slate-600 mb-4" />
          <h2 className="text-lg font-semibold text-gray-700 dark:text-slate-300">No orders yet</h2>
          <p className="text-sm text-gray-400 dark:text-slate-500 mt-1 max-w-xs">
            Start sharing your storefront link!
          </p>
          {tenant.domain && (
            <p className="mt-3 font-mono text-xs text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg px-4 py-2">
              {displayUrl}
            </p>
          )}
        </div>
      )}

      {tenant && orders.length > 0 && (
        <div className="rounded-2xl border border-gray-100 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm dark:shadow-none overflow-hidden backdrop-blur-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-white/10 bg-gray-50/60 dark:bg-white/5">
                <th className="px-5 py-3.5 text-left font-semibold text-gray-500 dark:text-slate-400">#</th>
                <th className="px-5 py-3.5 text-left font-semibold text-gray-500 dark:text-slate-400">Date</th>
                <th className="px-5 py-3.5 text-left font-semibold text-gray-500 dark:text-slate-400">Customer</th>
                <th className="px-5 py-3.5 text-left font-semibold text-gray-500 dark:text-slate-400">Product</th>
                <th className="px-5 py-3.5 text-right font-semibold text-gray-500 dark:text-slate-400">Amount</th>
                <th className="px-5 py-3.5 text-center font-semibold text-gray-500 dark:text-slate-400">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-white/5">
              {orders.map((order, i) => {
                // Parse itemsJson to get the first item's product name
                const items = Array.isArray(order.itemsJson)
                  ? (order.itemsJson as OrderItem[])
                  : [];
                const firstItem  = items[0];
                const productName = firstItem?.name ?? "—";
                const itemCount   = items.length;

                return (
                  <tr
                    key={order.id}
                    className="hover:bg-indigo-50/30 dark:hover:bg-indigo-500/5 transition-colors group"
                  >
                    <td className="px-5 py-4 text-gray-300 dark:text-slate-600 font-mono text-xs tabular-nums group-hover:text-indigo-400 transition-colors">
                      {String(i + 1).padStart(2, "0")}
                    </td>

                    <td className="px-5 py-4 text-gray-500 dark:text-slate-400 text-xs whitespace-nowrap tabular-nums">
                      <p className="font-medium text-gray-700 dark:text-slate-300">
                        {new Date(order.createdAt).toLocaleDateString("en-GB", {
                          day: "2-digit", month: "short", year: "numeric",
                        })}
                      </p>
                      <p className="text-gray-400 dark:text-slate-500 mt-0.5">
                        {new Date(order.createdAt).toLocaleTimeString("en-GB", {
                          hour: "2-digit", minute: "2-digit",
                        })}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-gray-900 dark:text-white truncate max-w-[180px]">
                        {order.customerMobile}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-gray-900 dark:text-white font-medium truncate max-w-[200px]">
                        {productName}
                      </p>
                      {itemCount > 1 && (
                        <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
                          +{itemCount - 1} more item{itemCount - 1 > 1 ? "s" : ""}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4 text-right tabular-nums">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        ₦{Number(order.totalCost).toLocaleString()}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center">
                      <StatusBadge status={order.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="border-t border-gray-100 dark:border-white/10 px-5 py-3 bg-gray-50/40 dark:bg-white/5 flex items-center justify-between">
            <p className="text-xs text-gray-500 dark:text-slate-400">
              {orders.length} order{orders.length !== 1 ? "s" : ""} total
            </p>
            <p className="text-xs font-semibold text-gray-700 dark:text-slate-300">
              Revenue:{" "}
              <span className="text-emerald-600 dark:text-emerald-400">
                ₦{orders
                    .filter((o) => ["confirmed", "fulfilled"].includes(o.status))
                    .reduce((sum, o) => sum + Number(o.totalCost), 0)
                    .toLocaleString()}
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
