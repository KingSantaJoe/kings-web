"use server";

import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { TIER_LIMITS } from "@/lib/permissions";


/**
 * Resolves the Tenant row owned by the currently authenticated Clerk user.
 * Throws (redirects to sign-in) if the user is unauthenticated.
 * Returns null if the user has no tenant yet.
 */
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
    if (tenant && tenant.ownerId === userId) {
      return tenant;
    }
  }

  // Fallback
  return prisma.tenant.findFirst({
    where: { ownerId: userId },
    select: { id: true, plan: true },
  });
}


export async function createProduct(formData: FormData) {
  const tenant = await getOwnedTenant();
  if (!tenant) throw new Error("No tenant found for this account.");

  const name        = (formData.get("name")        as string).trim();
  const description = (formData.get("description") as string | null)?.trim() || null;
  const priceRaw    = (formData.get("price")       as string).trim();
  const imageUrl    = (formData.get("imageUrl")    as string | null)?.trim() || null;

  const price = parseFloat(priceRaw);
  if (!name || isNaN(price) || price < 0) {
    throw new Error("Name and a valid price are required.");
  }

  // Check limits
  const currentCount = await prisma.product.count({ where: { tenantId: tenant.id } });
  const limit = TIER_LIMITS[tenant.plan as keyof typeof TIER_LIMITS]?.maxProducts ?? 10;
  if (currentCount >= limit) {
    throw new Error(`Product limit reached. Your current plan allows up to ${limit} products.`);
  }

  await prisma.product.create({
    data: {
      tenantId:    tenant.id,
      name,
      description,
      price,
      imageUrl,
      isAvailable: true,
      isHidden:    false,
    },
  });

  revalidatePath("/dashboard/products");
  revalidatePath("/[domain]", "page");
  redirect("/dashboard/products");
}


export async function updateProduct(id: string, formData: FormData) {
  const tenant = await getOwnedTenant();
  if (!tenant) throw new Error("No tenant found for this account.");

  // Ownership guard — ensure this product belongs to the caller's tenant
  const existing = await prisma.product.findFirst({
    where: { id, tenantId: tenant.id },
    select: { id: true },
  });
  if (!existing) throw new Error("Product not found or access denied.");

  const name        = (formData.get("name")        as string).trim();
  const description = (formData.get("description") as string | null)?.trim() || null;
  const priceRaw    = (formData.get("price")       as string).trim();
  const imageUrl    = (formData.get("imageUrl")    as string | null)?.trim() || null;

  const price = parseFloat(priceRaw);
  if (!name || isNaN(price) || price < 0) {
    throw new Error("Name and a valid price are required.");
  }

  await prisma.product.update({
    where: { id },
    data: {
      name,
      description,
      price,
      // Only overwrite imageUrl when a new one was actually provided
      ...(imageUrl ? { imageUrl } : {}),
    },
  });

  revalidatePath("/dashboard/products");
  revalidatePath(`/dashboard/products/${id}`);
  revalidatePath("/[domain]", "page");
  redirect("/dashboard/products");
}

/**
 * Queries Gemini 2.5 Flash for the current average Nigerian retail price of
 * a given product. Returns the price as a plain integer (Naira), or null if
 * the API call fails or the model returns an unusable value.
 *
 * @param productName - The name typed by the user in the product form.
 * @returns Suggested price in Naira (number), or null on error / short input.
 */
export async function suggestMarketPrice(
  productName: string
): Promise<number | null> {
  const name = productName.trim();
  if (name.length < 3) return null;

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });

    const prompt =
      `You are an expert in the Nigerian e-commerce and retail market. ` +
      `What is the current average retail price in Naira for the following product: ${name}. ` +
      `Return ONLY a raw integer representing the price. ` +
      `Do not include commas, text, or the Naira symbol. ` +
      `For example, if the price is 15000, return exactly 15000. ` +
      `If you do not know, return 0.`;

    const result = await model.generateContent(prompt);
    const text   = result.response.text().trim();

    const parsed = Number(text);

    // Guard: treat 0, NaN, or negative as a signal the model doesn't know
    if (!isFinite(parsed) || parsed <= 0) return null;

    return parsed;
  } catch (err) {
    // Swallow errors so the UI never crashes — the suggestion is optional
    console.error("[suggestMarketPrice] Gemini API error:", err);
    return null;
  }
}
