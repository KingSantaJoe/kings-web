import type { ReactNode } from "react";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

interface TenantLayoutProps {
  children: ReactNode;
  params: Promise<{ domain: string }>;
}

/**
 * Layout wrapper for all tenant storefront pages.
 *
 * Responsibilities:
 * 1. Fetch the Tenant record to read the themeColor.
 * 2. Inject the --tenant-color CSS custom property so Tailwind's `brand`
 *    color utility picks up the right value throughout the storefront.
 * 3. Return 404 for unknown/suspended domains.
 */
export default async function TenantLayout({
  children,
  params,
}: TenantLayoutProps) {
  const { domain } = await params;

  const tenant = await prisma.tenant.findUnique({
    where: { domain },
    select: { id: true, status: true, themeColor: true, businessName: true },
  });

  if (!tenant || tenant.status === "suspended") {
    notFound();
  }

  return (
    <div
      style={
        { "--tenant-color": tenant.themeColor } as React.CSSProperties
      }
      className="min-h-screen"
    >
      {children}
    </div>
  );
}
