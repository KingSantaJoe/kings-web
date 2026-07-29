import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { EditorClient } from "./EditorClient";

export const metadata: Metadata = {
  title: "Visual Editor",
  description: "Customize your storefront layout using our strict block-stacking editor.",
};

export default async function EditorPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const cookieStore = await cookies();
  const activeStoreId = cookieStore.get("active-store-id")?.value;

  let tenant = null;
  if (activeStoreId) {
    const selectFields = {
      id: true,
      plan: true,
      storeConfig: true,
      businessName: true,
      themeColor: true,
      logoUrl: true,
      domain: true,
      products: { select: { id: true, name: true, price: true, imageUrl: true, description: true } }
    };
    tenant = await prisma.tenant.findFirst({
      where: { id: activeStoreId, ownerId: userId },
      select: selectFields,
    });
  }

  if (!tenant) {
    const selectFields = {
      id: true,
      plan: true,
      storeConfig: true,
      businessName: true,
      themeColor: true,
      logoUrl: true,
      domain: true,
      products: { select: { id: true, name: true, price: true, imageUrl: true, description: true } }
    };
    tenant = await prisma.tenant.findFirst({
      where:  { ownerId: userId },
      orderBy: { createdAt: "asc" },
      select: selectFields,
    });
  }

  if (!tenant) {
    redirect("/dashboard/new");
  }

  const config = tenant.storeConfig ? (typeof tenant.storeConfig === "string" ? JSON.parse(tenant.storeConfig) : tenant.storeConfig) : [];
  const safeTenant = {
    ...tenant,
    products: tenant.products.map((p: any) => ({
      ...p,
      price: p.price.toString()
    }))
  };

  return <EditorClient tenant={safeTenant} initialConfig={Array.isArray(config) ? config : []} />;
}
