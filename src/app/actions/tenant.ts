"use server";

import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { hasFeature } from "@/lib/permissions";


import { cookies } from "next/headers";

async function getOwnedTenant() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const cookieStore = await cookies();
  const activeStoreId = cookieStore.get("active-store-id")?.value;

  let tenant = null;
  if (activeStoreId) {
    tenant = await prisma.tenant.findUnique({
      where: { id: activeStoreId },
      select: { id: true, ownerId: true, plan: true },
    });
    // Ensure the tenant actually belongs to this user before returning it
    if (tenant && tenant.ownerId === userId) {
      return { userId, tenant };
    }
  }

  // Fallback to first store if no valid active cookie
  tenant = await prisma.tenant.findFirst({
    where:  { ownerId: userId },
    select: { id: true, ownerId: true, plan: true },
  });
  
  return { userId, tenant };
}


/**
 * Updates Brand Identity fields for the logged-in user's Tenant.
 * Only touches fields that are present in the Prisma schema.
 */
export async function updateTenantSettings(formData: FormData) {
  const { tenant } = await getOwnedTenant();
  if (!tenant) throw new Error("No storefront found for this account.");

  const businessName   = (formData.get("businessName")   as string).trim();
  const themeColor     = (formData.get("themeColor")     as string).trim();
  const whatsappNumber = (formData.get("whatsappNumber") as string | null)?.trim() || null;
  const logoUrl        = (formData.get("logoUrl")        as string | null)?.trim() || null;
  const bgImageUrl     = (formData.get("bgImageUrl")     as string | null)?.trim() || null;

  if (!businessName) throw new Error("Store name is required.");

  // Validate hex colour — Paystack can send arbitrary strings
  const hexRe = /^#[0-9A-Fa-f]{6}$/;
  const safeColor = hexRe.test(themeColor) ? themeColor : "#6366f1";

  await prisma.tenant.update({
    where: { id: tenant.id },
    data: {
      businessName,
      themeColor:    safeColor,
      whatsappNumber,
      // Only overwrite logoUrl when a new one was provided
      ...(logoUrl ? { logoUrl } : {}),
      // Overwrite bgImageUrl (can be empty string to clear, so we just pass it)
      bgImageUrl,
    },
  });


  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");
  // Revalidate the public storefront so themeColor changes show immediately
  revalidatePath("/[domain]", "page");
}


/**
 * Permanently deletes a specific Tenant and all related data.
 * Verifies IDOR (ownerId === user.id).
 * The Prisma schema already has `onDelete: Cascade` on Product, Notice, and
 * Order, so deleting the Tenant row is sufficient.
 */
export async function deleteStorefront(tenantId: string) {
  const { userId } = await auth();
  if (!userId) return { error: "Unauthorized" };

  // Verify the tenant belongs to the logged-in user
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
  });

  if (!tenant || tenant.ownerId !== userId) {
    return { error: "Storefront not found or unauthorized." };
  }

  // Delete the tenant (cascades automatically)
  await prisma.tenant.delete({ where: { id: tenantId } });

  // Clear the active store cookie so they aren't stuck on a deleted store
  const cookieStore = await cookies();
  cookieStore.delete("active-store-id");

  return { success: true };
}


export async function createTenant(formData: FormData) {
  const { userId } = await auth();
  if (!userId) return { error: "Unauthorized" };

  const existingTenants = await prisma.tenant.findMany({ 
    where: { ownerId: userId },
    select: { plan: true }
  });

  if (existingTenants.length > 0) {
    // Check if any existing tenant has the multi_store feature
    const canCreateMultiple = existingTenants.some(t => hasFeature(t.plan, "multi_store"));
    if (!canCreateMultiple) {
      return { error: 'Storefront limit reached. Upgrade to Empire to manage multiple stores.' };
    }
  }

  const businessName = (formData.get("businessName") as string | null)?.trim();
  const rawSlug = (formData.get("subdomain") as string | null)?.trim();
  const businessType = (formData.get("businessType") as string | null)?.trim() || "General";
  const logoUrl = (formData.get("logoUrl") as string | null)?.trim() || null;
  const customHeroHtml = (formData.get("customHeroHtml") as string | null)?.trim() || null;
  const themeColor = (formData.get("themeColor") as string | null)?.trim() || "#6366f1";

  const isDeveloperMode = formData.get("isDeveloperMode") === "true";
  const customApiKey = (formData.get("customApiKey") as string | null)?.trim() || null;
  const customApiEndpoint = (formData.get("customApiEndpoint") as string | null)?.trim() || null;
  const preferredModel = (formData.get("preferredModel") as string | null)?.trim() || null;

  if (!businessName || !rawSlug) {
    return { error: "Store name and subdomain are required." };
  }

  const domain = rawSlug.toLowerCase().replace(/[^a-z0-9-]/g, "-");

  // Check if domain already exists
  const existing = await prisma.tenant.findUnique({ where: { domain } });
  if (existing) {
    return { error: "That subdomain is already taken." };
  }

  const tenant = await prisma.tenant.create({
    data: {
      businessName,
      domain,
      ownerId: userId,
      plan: "hustle",
      status: "active",
      businessType,
      logoUrl,
      themeColor,
      customHeroHtml,
      isDeveloperMode,
      customApiKey,
      customApiEndpoint,
      preferredModel,
    },
  });

  revalidatePath("/dashboard");
  return { success: true, tenantId: tenant.id };
}


export async function cycleDevTier() {
  const { tenant } = await getOwnedTenant();
  if (!tenant) throw new Error("No storefront found.");

  const currentPlan = tenant.plan;
  const planOrder: ("hustle" | "startup" | "premium" | "empire")[] = ["hustle", "startup", "premium", "empire"];
  const nextIndex = (planOrder.indexOf(currentPlan as any) + 1) % planOrder.length;
  const nextPlan = planOrder[nextIndex];

  await prisma.tenant.update({
    where: { id: tenant.id },
    data: { plan: nextPlan }
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  revalidatePath("/[domain]", "page");
  
  return { success: true, newPlan: nextPlan };
}
