import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import { Package, Plus, Eye, EyeOff, Tag } from "lucide-react";
import type { Product } from "@prisma/client";

export const metadata: Metadata = {
  title: "Catalogue",
};


import { cookies } from "next/headers";

async function getCatalogueData(ownerId: string) {
  const cookieStore = await cookies();
  const activeStoreId = cookieStore.get("active-store-id")?.value;

  let tenant = null;
  if (activeStoreId) {
    tenant = await prisma.tenant.findUnique({
      where: { id: activeStoreId },
      select: { id: true, businessName: true, ownerId: true },
    });
    if (tenant?.ownerId !== ownerId) tenant = null;
  }

  if (!tenant) {
    tenant = await prisma.tenant.findFirst({
      where: { ownerId },
      select: { id: true, businessName: true },
    });
  }

  if (!tenant) return null;

  const products = await prisma.product.findMany({
    where: { tenantId: tenant.id },
    orderBy: { createdAt: "desc" },
  });

  return { tenant, products };
}


function ProductRow({ product }: { product: Product }) {
  return (
    <tr className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
      <td className="py-4 pl-6 pr-4 w-16">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-12 w-12 rounded-lg object-cover"
          />
        ) : (
          <div className="h-12 w-12 rounded-lg bg-gray-100 flex items-center justify-center">
            <Package className="h-5 w-5 text-gray-300" />
          </div>
        )}
      </td>

      <td className="py-4 pr-6">
        <p className="text-sm font-medium text-gray-900">{product.name}</p>
        {product.description && (
          <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
            {product.description}
          </p>
        )}
      </td>

      <td className="py-4 pr-6 text-sm text-gray-700">
        <span className="font-semibold">₦{Number(product.price).toLocaleString()}</span>
        {product.discountPrice && (
          <span className="ml-2 text-xs text-green-600 font-medium">
            Sale: ₦{Number(product.discountPrice).toLocaleString()}
          </span>
        )}
      </td>

      <td className="py-4 pr-6">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium
              ${product.isAvailable ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}
          >
            {product.isAvailable ? "Available" : "Unavailable"}
          </span>
          {product.isHidden && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
              <EyeOff className="h-3 w-3" />
              Hidden
            </span>
          )}
        </div>
      </td>

      <td className="py-4 pr-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Edit ${product.name}`}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:border-indigo-300 hover:text-indigo-600 transition-colors"
          >
            Edit
          </button>
          <button
            type="button"
            aria-label={product.isHidden ? `Show ${product.name}` : `Hide ${product.name}`}
            className="rounded-lg border border-gray-200 p-1.5 text-gray-400 hover:border-gray-300 hover:text-gray-600 transition-colors"
          >
            {product.isHidden ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </td>
    </tr>
  );
}


export default async function CataloguePage() {
  const { userId } = await auth();
  if (!userId) return null;

  const data = await getCatalogueData(userId);

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
        <Package className="h-12 w-12 text-gray-300" />
        <h1 className="text-xl font-bold text-gray-900">No store found</h1>
        <p className="text-gray-500 text-sm">Create your store first from the onboarding flow.</p>
      </div>
    );
  }

  const { products } = data;
  const availableCount = products.filter((p) => p.isAvailable && !p.isHidden).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Catalogue</h1>
          <p className="text-sm text-gray-500 mt-1">
            {products.length} item{products.length !== 1 ? "s" : ""} total &mdash;{" "}
            {availableCount} visible to customers
          </p>
        </div>
        <button
          type="button"
          id="add-product-btn"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4" />
          Add item
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Items", value: products.length, icon: Package },
          { label: "Available", value: availableCount, icon: Eye },
          {
            label: "On Sale",
            value: products.filter((p) => p.discountPrice).length,
            icon: Tag,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-gray-100 bg-white px-5 py-4 flex items-center gap-4 shadow-sm"
          >
            <stat.icon className="h-8 w-8 text-indigo-400" />
            <div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-400">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <Package className="h-12 w-12 text-gray-200" />
            <p className="text-sm font-medium text-gray-400">
              No products yet. Add your first item to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70">
                  <th className="py-3 pl-6 pr-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400 w-16">
                    Image
                  </th>
                  <th className="py-3 pr-6 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Name
                  </th>
                  <th className="py-3 pr-6 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Price
                  </th>
                  <th className="py-3 pr-6 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Status
                  </th>
                  <th className="py-3 pr-6 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <ProductRow key={product.id} product={product} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
