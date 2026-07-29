"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Store, ChevronsUpDown, Check } from "lucide-react";

type StoreData = {
  id: string;
  businessName: string;
  domain: string;
};

interface StoreSwitcherProps {
  stores: StoreData[];
  activeStoreId?: string;
}

export function StoreSwitcher({ stores, activeStoreId }: StoreSwitcherProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Handle outside click to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (stores.length === 0) {
    return null;
  }

  // If no activeStoreId is passed, default to the first store
  const currentId = activeStoreId || stores[0].id;
  const activeStore = stores.find((s) => s.id === currentId) || stores[0];

  const handleSelect = (selectedId: string) => {
    setIsOpen(false);
    if (selectedId === currentId) return;

    // Set cookie (expires in 30 days)
    document.cookie = `active-store-id=${selectedId}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
    
    // Refresh the current route so server components refetch with new cookie
    router.refresh();
  };

  return (
    <div className="px-4 py-4 border-b border-gray-100 dark:border-white/5 bg-gray-50/30 dark:bg-transparent" ref={dropdownRef}>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex w-full items-center justify-between rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#0d1224] px-3 py-2.5 shadow-sm hover:bg-gray-50 dark:hover:bg-white/5 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <div className="flex items-center gap-2.5 truncate">
            <div className="rounded-md bg-indigo-100 dark:bg-indigo-500/20 p-1.5 shrink-0">
              <Store className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <span className="truncate text-sm font-semibold text-gray-900 dark:text-white">
              {activeStore.businessName}
            </span>
          </div>
          <ChevronsUpDown className="h-4 w-4 text-gray-400 dark:text-slate-500 shrink-0 ml-2" />
        </button>

        {isOpen && (
          <div className="mt-2 w-full overflow-hidden rounded-xl border border-gray-100 dark:border-white/10 bg-white dark:bg-[#1a2133] p-1 shadow-inner focus:outline-none animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
              Your Storefronts
            </div>
            <ul className="max-h-60 overflow-auto py-1" role="listbox">
              {stores.map((store) => {
                const isActive = store.id === currentId;
                return (
                  <li key={store.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(store.id)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                        isActive
                          ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-semibold"
                          : "text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-white/5"
                      }`}
                      role="option"
                      aria-selected={isActive}
                    >
                      <span className="truncate">{store.businessName}</span>
                      {isActive && <Check className="h-4 w-4 shrink-0" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
