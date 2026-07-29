"use client";

import { useState, useTransition } from "react";
import { Loader2, ShoppingBag, AlertCircle } from "lucide-react";
import { initializeCheckout } from "@/app/actions/checkout";


interface CheckoutButtonProps {
  productId:   string;
  productName: string;
  domain:      string;
  /** Tenant themeColor — drives button gradient and shadow */
  color:       string;
}


export function CheckoutButton({
  productId,
  productName,
  domain,
  color,
}: CheckoutButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError]            = useState<string | null>(null);

  function handleBuy() {
    setError(null);
    startTransition(async () => {
      try {
        const url = await initializeCheckout(productId, domain);
        // Redirect the buyer to Paystack's hosted payment page
        window.location.href = url;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Something went wrong.";
        setError(msg);
      }
    });
  }

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <button
        type="button"
        onClick={handleBuy}
        disabled={isPending}
        aria-label={`Buy ${productName}`}
        className="flex-shrink-0 w-full flex items-center justify-center gap-1.5 rounded-xl px-4 py-2
                   text-xs font-bold text-white transition-all duration-200
                   hover:scale-[1.03] active:scale-[0.97]
                   focus:outline-none focus:ring-2 focus:ring-offset-1
                   disabled:opacity-70 disabled:cursor-not-allowed disabled:scale-100"
        style={{
          background: isPending
            ? `${color}aa`
            : `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`,
          boxShadow: `0 4px 14px ${color}35`,
        }}
      >
        {isPending ? (
          <>
            <Loader2 className="h-3 w-3 animate-spin" />
            Redirecting…
          </>
        ) : (
          <>
            <ShoppingBag className="h-3 w-3" />
            Buy Now
          </>
        )}
      </button>

      {error && (
        <p className="flex items-start gap-1 text-[10px] leading-tight text-rose-500">
          <AlertCircle className="h-3 w-3 mt-px flex-shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
