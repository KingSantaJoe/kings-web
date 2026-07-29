"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  Sparkles,
  Loader2,
  ImageIcon,
  Tag,
  FileText,
  DollarSign,
  CheckCircle2,
  XCircle,
  UploadCloud,
  X,
  RefreshCw,
} from "lucide-react";
import { updateProduct, suggestMarketPrice } from "@/app/actions/product";
import { UploadDropzone } from "@/lib/uploadthing";


interface Product {
  id:          string;
  name:        string;
  description: string | null;
  price:       string | number | { toString(): string }; // Prisma Decimal
  imageUrl:    string | null;
  isAvailable: boolean;
  isHidden:    boolean;
}


function useDebounce<T extends (...args: Parameters<T>) => void>(
  fn: T,
  delay: number
): T {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  return ((...args: Parameters<T>) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => fn(...args), delay);
  }) as T;
}


type UploadState =
  | { status: "idle" }
  | { status: "uploading"; progress: number }
  | { status: "done"; url: string; name: string; size: number }
  | { status: "error"; message: string };


export function EditProductForm({ product }: { product: Product }) {
  const initialPrice  = Number(product.price).toString();
  const initialImage  = product.imageUrl ?? "";

  const [price, setPrice]            = useState(initialPrice);
  const [suggestion, setSuggestion]  = useState<number | null>(null);
  const [suggesting, setSuggesting]  = useState(false);
  const [isPending, startTransition] = useTransition();
  const [upload, setUpload]          = useState<UploadState>({ status: "idle" });
  const formRef                      = useRef<HTMLFormElement>(null);

  // Debounced name → market price lookup
  const handleNameChange = useDebounce(async (value: string) => {
    setSuggestion(null);
    if (value.trim().length < 3) return;
    setSuggesting(true);
    try {
      const result = await suggestMarketPrice(value);
      setSuggestion(result);
    } finally {
      setSuggesting(false);
    }
  }, 600);

  function applySuggestion() {
    if (suggestion !== null) setPrice(String(suggestion));
  }

  function handleSubmit(formData: FormData) {
    formData.set("price", price);
    // If no new upload happened, carry the existing imageUrl forward
    if (upload.status !== "done") {
      formData.set("imageUrl", initialImage);
    }
    startTransition(() => updateProduct(product.id, formData));
  }

  function clearUpload() {
    setUpload({ status: "idle" });
  }

  // The URL that will be saved: prefer a fresh upload, else the existing one
  const effectiveImageUrl =
    upload.status === "done" ? upload.url : initialImage;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/dashboard/products"
        className="inline-flex items-center gap-2 text-sm text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-300 transition-colors group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
        Back to Products
      </Link>

      <div>
        <div className="inline-flex items-center justify-center h-11 w-11 rounded-2xl bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-100 dark:border-indigo-500/30 mb-3">
          <RefreshCw className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Product</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
          Changes will be reflected on your storefront immediately after saving.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-100 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm dark:shadow-none backdrop-blur-sm p-8">
        <form ref={formRef} action={handleSubmit} className="space-y-6">
          {/* Hidden imageUrl — always present so the action can read it */}
          <input type="hidden" name="imageUrl" value={effectiveImageUrl} />

          <div className="space-y-1.5">
            <label
              htmlFor="product-name"
              className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-slate-300"
            >
              <Tag className="h-4 w-4 text-gray-400 dark:text-slate-500" />
              Product Name
              <span className="text-rose-400" aria-hidden="true">*</span>
            </label>
            <input
              id="product-name"
              name="name"
              type="text"
              required
              autoFocus
              defaultValue={product.name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50/50 dark:bg-white/5 px-4 py-3 text-sm text-gray-900 dark:text-white
                         placeholder-gray-400 dark:placeholder-slate-500 focus:border-indigo-400 dark:focus:border-indigo-500/60 focus:bg-white dark:focus:bg-white/10 focus:outline-none focus:ring-2
                         focus:ring-indigo-200 dark:focus:ring-indigo-500/20 transition-all duration-200"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="product-desc"
              className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-slate-300"
            >
              <FileText className="h-4 w-4 text-gray-400 dark:text-slate-500" />
              Description
              <span className="ml-auto text-xs font-normal text-gray-400 dark:text-slate-500">Optional</span>
            </label>
            <textarea
              id="product-desc"
              name="description"
              rows={3}
              defaultValue={product.description ?? ""}
              placeholder="Describe your product — dimensions, materials, usage…"
              className="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50/50 dark:bg-white/5 px-4 py-3 text-sm text-gray-900 dark:text-white
                         placeholder-gray-400 dark:placeholder-slate-500 focus:border-indigo-400 dark:focus:border-indigo-500/60 focus:bg-white dark:focus:bg-white/10 focus:outline-none focus:ring-2
                         focus:ring-indigo-200 dark:focus:ring-indigo-500/20 transition-all duration-200 resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="product-price"
              className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-slate-300"
            >
              <DollarSign className="h-4 w-4 text-gray-400 dark:text-slate-500" />
              Price (₦ Naira)
              <span className="text-rose-400" aria-hidden="true">*</span>
            </label>

            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400 dark:text-slate-500">
                ₦
              </span>
              <input
                id="product-price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50/50 dark:bg-white/5 pl-8 pr-4 py-3 text-sm text-gray-900 dark:text-white
                           placeholder-gray-400 dark:placeholder-slate-500 focus:border-indigo-400 dark:focus:border-indigo-500/60 focus:bg-white dark:focus:bg-white/10 focus:outline-none focus:ring-2
                           focus:ring-indigo-200 dark:focus:ring-indigo-500/20 transition-all duration-200 tabular-nums"
              />
            </div>

            <div className="min-h-[1.5rem]">
              {suggesting && (
                <p className="flex items-center gap-1.5 text-xs text-indigo-400 animate-pulse">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Checking market average…
                </p>
              )}
              {!suggesting && suggestion !== null && (
                <button
                  type="button"
                  onClick={applySuggestion}
                  className="flex items-center gap-1.5 text-xs text-indigo-500 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors group/suggest"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-400 group-hover/suggest:scale-110 transition-transform" />
                  <span>
                    Market avg:{" "}
                    <span className="font-semibold">₦{suggestion.toLocaleString()}</span>
                  </span>
                  <span className="text-gray-400 dark:text-slate-500 group-hover/suggest:text-indigo-600 dark:group-hover/suggest:text-indigo-400 transition-colors">
                    (Click to apply)
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-slate-300">
                <ImageIcon className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                Product Image
                <span className="ml-1 text-xs font-normal text-gray-400 dark:text-slate-500">Optional</span>
              </label>
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 dark:bg-white/10 px-2.5 py-0.5 text-xs font-medium text-gray-500 dark:text-slate-400">
                <UploadCloud className="h-3 w-3" />
                Max 4 MB · JPG / PNG / WEBP
              </span>
            </div>

            {initialImage && upload.status === "idle" && (
              <div className="flex items-center gap-3 rounded-xl border border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/5 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={initialImage}
                  alt="Current product image"
                  className="h-16 w-16 rounded-lg object-cover border border-gray-200 dark:border-white/10 flex-shrink-0 bg-white dark:bg-white/5"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-600 dark:text-slate-300">Current image</p>
                  <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5 truncate">{initialImage}</p>
                  <p className="text-xs text-indigo-500 dark:text-indigo-400 mt-1">
                    Upload a new image below to replace it.
                  </p>
                </div>
              </div>
            )}

            {(upload.status === "idle" || upload.status === "uploading" || upload.status === "error") && (
              <div className="relative">
                <UploadDropzone
                  endpoint="productImage"
                  onUploadBegin={() => setUpload({ status: "uploading", progress: 0 })}
                  onUploadProgress={(progress) =>
                    setUpload({ status: "uploading", progress })
                  }
                  onClientUploadComplete={(res) => {
                    const file = res?.[0];
                    if (file) {
                      setUpload({
                        status: "done",
                        url:    file.url,
                        name:   file.name,
                        size:   file.size,
                      });
                    }
                  }}
                  onUploadError={(err) =>
                    setUpload({ status: "error", message: err.message })
                  }
                  appearance={{
                    container:
                      "border-2 border-dashed border-gray-200 dark:border-white/10 rounded-xl bg-gray-50/50 dark:bg-white/5 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:bg-indigo-50/30 dark:hover:bg-indigo-500/10 transition-all duration-200 cursor-pointer",
                    uploadIcon:     "text-gray-300 dark:text-slate-600",
                    label:          "text-sm text-gray-500 dark:text-slate-400 font-medium",
                    allowedContent: "hidden",
                    button:
                      "bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-semibold px-4 py-2 transition-colors",
                  }}
                />

                {upload.status === "uploading" && (
                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Loader2 className="h-3 w-3 animate-spin text-indigo-500 dark:text-indigo-400" />
                        Uploading…
                      </span>
                      <span className="tabular-nums font-semibold text-indigo-600 dark:text-indigo-400">
                        {upload.progress}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                        style={{ width: `${upload.progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {upload.status === "error" && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-500 dark:text-rose-400">
                    <XCircle className="h-4 w-4 flex-shrink-0" />
                    {upload.message} — please try again.
                  </p>
                )}
              </div>
            )}

            {upload.status === "done" && (
              <div className="flex items-center gap-4 rounded-xl border border-emerald-100 dark:border-emerald-500/20 bg-emerald-50 dark:bg-emerald-500/10 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={upload.url}
                  alt={upload.name}
                  className="h-16 w-16 rounded-lg object-cover border border-emerald-200 dark:border-emerald-500/30 flex-shrink-0 bg-white dark:bg-white/5"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400 flex-shrink-0" />
                    <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">New image ready</p>
                  </div>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400/80 truncate">{upload.name}</p>
                  <p className="text-xs text-emerald-500 dark:text-emerald-500/70 mt-0.5">
                    {(upload.size / 1024).toFixed(0)} KB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearUpload}
                  aria-label="Remove uploaded image"
                  className="rounded-lg p-1.5 text-emerald-400 dark:text-emerald-500 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors flex-shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div className="border-t border-gray-100 dark:border-white/10 pt-6 flex items-center justify-between gap-4">
            <Link
              href="/dashboard/products"
              className="rounded-xl border border-gray-200 dark:border-white/10 px-5 py-2.5 text-sm font-medium text-gray-600 dark:text-slate-300
                         hover:bg-gray-50 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white transition-all duration-200"
            >
              Cancel
            </Link>

            <button
              id="update-product-btn"
              type="submit"
              disabled={isPending || upload.status === "uploading"}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white
                         hover:bg-indigo-500 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-indigo-500
                         focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed
                         transition-all duration-200 shadow-md shadow-indigo-500/20"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <p className="text-center text-xs text-gray-400 dark:text-slate-500">
        Leaving the image section empty keeps the{" "}
        <span className="font-medium text-gray-500 dark:text-slate-400">current image</span> unchanged.
      </p>
    </div>
  );
}
