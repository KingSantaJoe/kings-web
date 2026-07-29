import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { EditProductForm } from "../EditProductForm";


interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    select: { name: true },
  });
  return {
    title: product ? `Edit — ${product.name}` : "Edit Product",
  };
}


export default async function EditProductPage({ params }: PageProps) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { id } = await params;

  // Fetch the product and verify ownership
  const product = await prisma.product.findUnique({
    where: { id },
    select: {
      id:          true,
      name:        true,
      description: true,
      price:       true,
      imageUrl:    true,
      isAvailable: true,
      isHidden:    true,
      tenant:      { select: { ownerId: true } },
    },
  });

  if (!product || product.tenant.ownerId !== userId) notFound();

  return <EditProductForm product={product} />;
}
