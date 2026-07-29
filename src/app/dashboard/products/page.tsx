import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import Link from "next/link";
import type { Metadata } from "next";
import {
  Package,
  Plus,
  Eye,
  EyeOff,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Products",
  description: "Manage your storefront products.",
};


async function getProducts(userId: string) {
  const cookieStore = await cookies();
  const activeStoreId = cookieStore.get("active-store-id")?.value;

  let tenant = null;
  if (activeStoreId) {
    tenant = await prisma.tenant.findFirst({
      where: { id: activeStoreId, ownerId: userId },
      select: { id: true, businessName: true },
    });
  }
  
  if (!tenant) {
    tenant = await prisma.tenant.findFirst({
      where: { ownerId: userId },
      orderBy: { createdAt: "asc" },
      select: { id: true, businessName: true },
    });
  }

  if (!tenant) return { tenant: null, products: [] };

  const products = await prisma.product.findMany({
    where: { tenantId: tenant.id },
    orderBy: { createdAt: "desc" },
    select: {
      id:          true,
      name:        true,
      price:       true,
      discountPrice: true,
      description: true,
      imageUrl:    true,
      isAvailable: true,
      isHidden:    true,
      createdAt:   true,
    },
  });

  return { tenant, products };
}


export default async function ProductsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { tenant, products } = await getProducts(userId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Products</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
            {tenant
              ? `${products.length} product${products.length !== 1 ? "s" : ""} in ${tenant.businessName}`
              : "No storefront found — create one first."}
          </p>
        </div>

        {tenant && (
          <Link
            href="/dashboard/products/new"
            id="add-product-btn"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white
                       hover:bg-indigo-500 active:scale-[0.98] transition-all duration-200 shadow-md shadow-indigo-500/20 self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
        )}
      </div>

      {!tenant && (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 py-20 text-center">
          <ShoppingBag className="h-12 w-12 text-gray-300 dark:text-slate-600 mb-4" />
          <h2 className="text-lg font-semibold text-gray-700 dark:text-slate-300">No storefront yet</h2>
          <p className="text-sm text-gray-400 dark:text-slate-500 mt-1 max-w-xs">
            You need a storefront before you can add products.
          </p>
          <Link
            href="/dashboard/new"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-500/20"
          >
            Create Storefront <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {tenant && products.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 py-20 text-center">
          <Package className="h-12 w-12 text-gray-300 dark:text-slate-600 mb-4" />
          <h2 className="text-lg font-semibold text-gray-700 dark:text-slate-300">No products yet</h2>
          <p className="text-sm text-gray-400 dark:text-slate-500 mt-1 max-w-xs">
            Add your first product and it will appear on your storefront immediately.
          </p>
          <Link
            href="/dashboard/products/new"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-500/20"
          >
            <Plus className="h-4 w-4" /> Add Product
          </Link>
        </div>
      )}

      {tenant && products.length > 0 && (
        <div className="rounded-2xl border border-gray-100 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm dark:shadow-none overflow-hidden backdrop-blur-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-white/10 bg-gray-50/60 dark:bg-white/5">
                <th className="px-5 py-3.5 text-left font-semibold text-gray-500 dark:text-slate-400 w-12">#</th>
                <th className="px-5 py-3.5 text-left font-semibold text-gray-500 dark:text-slate-400">Product</th>
                <th className="px-5 py-3.5 text-right font-semibold text-gray-500 dark:text-slate-400">Price</th>
                <th className="px-5 py-3.5 text-center font-semibold text-gray-500 dark:text-slate-400">Status</th>
                <th className="px-5 py-3.5 text-right font-semibold text-gray-500 dark:text-slate-400">Added</th>
                <th className="px-5 py-3.5 text-right font-semibold text-gray-500 dark:text-slate-400 w-24">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-white/5">
              {products.map((product, i) => (
                <tr
                  key={product.id}
                  className="hover:bg-indigo-50/30 dark:hover:bg-indigo-500/5 transition-colors group"
                >
                  <td className="px-5 py-4 text-gray-300 dark:text-slate-600 font-mono text-xs tabular-nums group-hover:text-indigo-400 transition-colors">
                    {String(i + 1).padStart(2, "0")}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {product.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-10 w-10 rounded-lg object-cover border border-gray-100 dark:border-white/10 flex-shrink-0 bg-white dark:bg-white/5"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center flex-shrink-0">
                          <Package className="h-5 w-5 text-indigo-300 dark:text-indigo-400" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white truncate">{product.name}</p>
                        {product.description && (
                          <p className="text-xs text-gray-400 dark:text-slate-500 truncate max-w-xs mt-0.5">
                            {product.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-right tabular-nums">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      ₦{Number(product.price).toLocaleString()}
                    </span>
                    {product.discountPrice && (
                      <span className="ml-2 text-xs text-gray-400 dark:text-slate-500 line-through">
                        ₦{Number(product.discountPrice).toLocaleString()}
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-4 text-center">
                    <div className="inline-flex items-center gap-1.5">
                      {product.isHidden ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 dark:bg-white/10 px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:text-slate-400">
                          <EyeOff className="h-3 w-3" /> Hidden
                        </span>
                      ) : product.isAvailable ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-500/20 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          <Eye className="h-3 w-3" /> Live
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-500/20 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                          Unavailable
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-5 py-4 text-right text-xs text-gray-400 dark:text-slate-500 tabular-nums whitespace-nowrap">
                    {new Date(product.createdAt).toLocaleDateString("en-GB", {
                      day:   "2-digit",
                      month: "short",
                      year:  "numeric",
                    })}
                  </td>

                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/dashboard/products/${product.id}/edit`}
                      className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Edit →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-gray-100 dark:border-white/10 px-5 py-3 bg-gray-50/40 dark:bg-white/5 flex items-center justify-between">
            <p className="text-xs text-gray-500 dark:text-slate-400">
              {products.length} product{products.length !== 1 ? "s" : ""} total
            </p>
            <Link
              href="/dashboard/products/new"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" /> Add another
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
