"use server";

import { prisma } from "@/lib/prisma";


interface PaystackInitResponse {
  status:  boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code:       string;
    reference:         string;
  };
}


/**
 * Creates a Paystack transaction for a single product purchase.
 *
 * @param productId - Prisma Product.id
 * @param domain    - The tenant's subdomain slug (used for callback URL)
 * @returns         The Paystack `authorization_url` to redirect the buyer to
 */
export async function initializeCheckout(
  productId: string,
  domain:    string
): Promise<string> {
  // 1. Resolve product + tenant in a single query
  const product = await prisma.product.findFirst({
    where: {
      id:          productId,
      isAvailable: true,
      isHidden:    false,
    },
    select: {
      id:    true,
      name:  true,
      price: true,
      tenant: {
        select: { id: true, businessName: true, status: true },
      },
    },
  });

  if (!product)         throw new Error("Product not found or unavailable.");
  if (!product.tenant)  throw new Error("Tenant not found.");
  if (product.tenant.status === "suspended") throw new Error("This store is currently suspended.");

  // 2. Build Paystack request
  const secretKey    = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey)    throw new Error("PAYSTACK_SECRET_KEY is not configured.");

  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
  const baseDomain = process.env.NODE_ENV === 'production' ? 'kings-web-flax.vercel.app' : 'localhost:3000';

  // Callback lands back on the tenant's storefront after payment
  const callbackUrl = `${protocol}://${domain}.${baseDomain}`;

  // Paystack works in Kobo (smallest NGN unit = 1/100 Naira)
  const amountKobo   = Math.round(Number(product.price) * 100);

  // Dummy buyer email — replace with real buyer email once auth is added to storefront
  const buyerEmail   = `buyer+${domain}@kings-web.app`;

  // Unique reference: productId prefix + timestamp keeps it traceable
  const reference    = `${productId.slice(-8)}-${Date.now()}`;

  const body = {
    email:        buyerEmail,
    amount:       amountKobo,
    currency:     "NGN",
    reference,
    callback_url: callbackUrl,
    metadata: {
      product_id:   product.id,
      product_name: product.name,
      tenant_id:    product.tenant.id,
      domain,
    },
  };

  // 3. Call Paystack initialize endpoint
  const response = await fetch("https://api.paystack.co/transaction/initialize", {
    method:  "POST",
    headers: {
      "Content-Type":  "application/json",
      "Authorization": `Bearer ${secretKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Paystack error ${response.status}: ${text}`);
  }

  const json = (await response.json()) as PaystackInitResponse;

  if (!json.status || !json.data?.authorization_url) {
    throw new Error(`Paystack rejected the request: ${json.message}`);
  }

  return json.data.authorization_url;
}
