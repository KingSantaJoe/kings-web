"use server";

import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateStoreConfig(tenantId: string, storeConfig: any[]) {
  const { userId } = await auth();
  if (!userId) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const tenant = await prisma.tenant.findFirst({
      where: { id: tenantId, ownerId: userId },
    });

    if (!tenant) {
      return { success: false, error: "Tenant not found or unauthorized" };
    }

    await prisma.tenant.update({
      where: { id: tenantId },
      data: { storeConfig },
    });

    revalidatePath("/dashboard/settings/editor");
    revalidatePath("/[domain]", "page"); // Revalidate storefront pages
    
    return { success: true };
  } catch (error) {
    console.error("Failed to update store config:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}
