"use client";

import { useTransition } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { deleteStorefront } from "@/app/actions/tenant";

export function DeleteStoreButton({ storeName, tenantId }: { storeName: string; tenantId: string }) {
  const [isDeleting, startDelete] = useTransition();

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to permanently delete ${storeName}? This cannot be undone.`)) {
      startDelete(async () => {
        const res = await deleteStorefront(tenantId);
        if (res?.error) {
          alert(res.error);
        } else {
          window.location.href = "/dashboard";
        }
      });
    }
  };

  return (
    <button 
      id="delete-store-btn" 
      type="button" 
      onClick={handleDelete}
      disabled={isDeleting}
      className="flex-shrink-0 inline-flex items-center gap-2 rounded-xl border-2 border-rose-300 dark:border-rose-700 bg-white dark:bg-transparent px-4 py-2.5 text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-600 dark:hover:bg-rose-600 hover:text-white hover:border-rose-600 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
    >
      {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
      {isDeleting ? "Deleting..." : "Delete Store"}
    </button>
  );
}
