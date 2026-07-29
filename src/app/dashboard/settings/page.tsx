import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SettingsClient } from "./SettingsClient";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your storefront settings, plan, and account.",
};

export default async function SettingsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const cookieStore = await cookies();
  const activeStoreId = cookieStore.get("active-store-id")?.value;

  let tenant = null;
  if (activeStoreId) {
    tenant = await prisma.tenant.findFirst({
      where: { id: activeStoreId, ownerId: userId },
      select: {
        id:             true,
        businessName:   true,
        domain:         true,
        themeColor:     true,
        whatsappNumber: true,
        logoUrl:        true,
        plan:           true,
        status:         true,
        createdAt:      true,
        isDeveloperMode: true,
        customApiKey:    true,
        customApiEndpoint: true,
        preferredModel:  true,
        bgImageUrl:      true,
      },
    });
  }

  if (!tenant) {
    tenant = await prisma.tenant.findFirst({
      where:  { ownerId: userId },
      orderBy: { createdAt: "asc" },
      select: {
        id:             true,
        businessName:   true,
        domain:         true,
        themeColor:     true,
        whatsappNumber: true,
        logoUrl:        true,
        plan:           true,
        status:         true,
        createdAt:      true,
        isDeveloperMode: true,
        customApiKey:    true,
        customApiEndpoint: true,
        preferredModel:  true,
        bgImageUrl:      true,
      },
    });
  }

  return <SettingsClient tenant={tenant} />;
}
