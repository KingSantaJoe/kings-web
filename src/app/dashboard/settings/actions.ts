"use server";

import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function updateDeveloperSettings(
  tenantId: string, 
  data: {
    isDeveloperMode: boolean;
    customApiKey?: string | null;
    customApiEndpoint?: string | null;
    preferredModel?: string | null;
  }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      throw new Error("Unauthorized");
    }

    // Verify ownership
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant || tenant.ownerId !== userId) {
      throw new Error("Unauthorized or Tenant not found");
    }

    await prisma.tenant.update({
      where: { id: tenantId },
      data: {
        isDeveloperMode: data.isDeveloperMode,
        customApiKey: data.customApiKey,
        customApiEndpoint: data.customApiEndpoint,
        preferredModel: data.preferredModel,
      }
    });

    return { success: true };
  } catch (error: any) {
    console.error("Failed to update developer settings:", error);
    return { success: false, error: error.message };
  }
}
