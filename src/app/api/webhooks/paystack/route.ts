import { type NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";


interface PaystackChargeData {
  reference: string;
  amount:    number;    // in kobo
  status:    string;   // "success" | "failed" | …
  customer: {
    email: string;
  };
  metadata?: {
    product_id?:   string;
    product_name?: string;
    tenant_id?:    string;
    domain?:       string;
  };
}

interface PaystackWebhookPayload {
  event: string;
  data:  PaystackChargeData;
}


function verifySignature(rawBody: string, signature: string): boolean {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return false;

  const expected = crypto
    .createHmac("sha512", secret)
    .update(rawBody)
    .digest("hex");

  // Constant-time comparison to prevent timing attacks
  return crypto.timingSafeEqual(
    Buffer.from(signature, "hex"),
    Buffer.from(expected, "hex")
  );
}


export async function POST(req: NextRequest) {
  // 1. Read raw body (needed for HMAC verification)
  const rawBody   = await req.text();
  const signature = req.headers.get("x-paystack-signature") ?? "";

  // 2. Verify signature
  if (!verifySignature(rawBody, signature)) {
    console.warn("[Paystack webhook] Invalid signature — rejecting.");
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  // 3. Parse payload
  let payload: PaystackWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as PaystackWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  // 4. Only handle charge.success
  if (payload.event !== "charge.success") {
    // Acknowledge other events so Paystack doesn't retry them
    return NextResponse.json({ received: true });
  }

  const { data } = payload;

  if (data.status !== "success") {
    return NextResponse.json({ received: true });
  }

  // 5. Resolve tenant from metadata
  const tenantId   = data.metadata?.tenant_id;
  const productId  = data.metadata?.product_id;
  const productName = data.metadata?.product_name ?? "Unknown Product";

  if (!tenantId) {
    console.error("[Paystack webhook] charge.success missing tenant_id in metadata.");
    return NextResponse.json({ error: "Missing tenant_id" }, { status: 400 });
  }

  // Verify the tenant exists
  const tenant = await prisma.tenant.findUnique({
    where:  { id: tenantId },
    select: { id: true },
  });

  if (!tenant) {
    console.error(`[Paystack webhook] Tenant ${tenantId} not found.`);
    return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
  }

  // 6. Persist the order
  // Order.customerMobile is required by the schema; store email as a stand-in
  // until buyer auth / phone collection is added to the storefront.
  const amountNaira = data.amount / 100;

  await prisma.order.create({
    data: {
      tenantId,
      customerMobile: data.customer.email,   // phone placeholder
      totalCost:      amountNaira,
      status:         "confirmed",
      itemsJson: [
        {
          productId:  productId ?? null,
          name:       productName,
          qty:        1,
          unitPrice:  amountNaira,
          reference:  data.reference,
        },
      ],
    },
  });

  console.log(
    `[Paystack webhook] Order created — tenant: ${tenantId}, ` +
    `product: ${productId}, ref: ${data.reference}, ₦${amountNaira}`
  );

  // 7. Always return 200 so Paystack stops retrying
  return NextResponse.json({ received: true });
}
