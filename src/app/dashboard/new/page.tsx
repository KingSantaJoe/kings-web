import type { Metadata } from "next";
import { NewStoreClient } from "./NewStoreClient";

export const metadata: Metadata = {
  title: "New Storefront",
  description: "Register a new tenant storefront on King's Web.",
};

export default function NewTenantPage() {
  return <NewStoreClient />;
}
