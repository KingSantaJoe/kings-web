"use client";

import { useRef, useState, useTransition } from "react";
import {
  Palette,
  Globe,
  Loader2,
  CheckCircle2,
  Zap,
  Crown,
  Trash2,
  AlertTriangle,
  Phone,
  Tag,
  X,
  ShieldAlert,
  ImageIcon,
  UploadCloud,
  XCircle,
  LayoutTemplate,
} from "lucide-react";
import Link from "next/link";
import { updateTenantSettings } from "@/app/actions/tenant";
import { UploadDropzone } from "@/lib/uploadthing";
import { DeleteStoreButton } from "@/components/DeleteStoreButton";
import { DeveloperSettings } from "@/components/dashboard/DeveloperSettings";


interface Tenant {
  id:             string;
  businessName:   string;
  domain:         string;
  themeColor:     string;
  whatsappNumber: string | null;
  logoUrl:        string | null;
  plan:           string;
  status:         string;
  createdAt:      Date | string;
  isDeveloperMode: boolean;
  customApiKey:    string | null;
  customApiEndpoint: string | null;
  preferredModel:  string | null;
  bgImageUrl?:     string | null;
}

type UploadState =
  | { status: "idle" }
  | { status: "uploading"; progress: number }
  | { status: "done"; url: string; name: string }
  | { status: "error"; message: string };


function ProModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="pro-modal-title">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-md rounded-3xl bg-gradient-to-br from-indigo-950 via-[#0d0d2b] to-violet-950
                      border border-indigo-500/20 shadow-2xl shadow-indigo-500/20 p-8 text-center overflow-hidden">
        <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-48 w-48 rounded-full bg-indigo-500/30 blur-3xl" aria-hidden="true" />
        <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 rounded-full p-1.5 text-indigo-400 hover:text-white hover:bg-white/10 transition-colors">
          <X className="h-4 w-4" />
        </button>
        <div className="relative">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 mb-5 shadow-lg shadow-amber-500/30">
            <Crown className="h-8 w-8 text-white" />
          </div>
          <h2 id="pro-modal-title" className="text-2xl font-extrabold text-white mb-2">Pro Plan</h2>
          <p className="text-indigo-300 text-sm mb-6">Unlock premium features for your storefront.</p>
          <ul className="text-left space-y-3 mb-8">
            {["Custom domain (yourstore.com)", "Unlimited products", "Advanced analytics", "Priority Paystack settlement", "Remove King's Web branding", "WhatsApp order notifications"].map((f) => (
              <li key={f} className="flex items-center gap-3 text-sm text-indigo-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />{f}
              </li>
            ))}
          </ul>
          <button type="button" className="w-full rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 py-3.5 text-sm font-bold text-white shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200">
            Coming Soon — Join Waitlist
          </button>
          <p className="mt-4 text-xs text-indigo-500">We&apos;ll notify you when Pro launches.</p>
        </div>
      </div>
    </div>
  );
}


export function SettingsClient({ tenant }: { tenant: Tenant | null }) {
  const [color, setColor]         = useState(tenant?.themeColor ?? "#6366f1");
  const [hexInput, setHexInput]   = useState(tenant?.themeColor ?? "#6366f1");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [saveError, setSaveError] = useState("");
  const [upload, setUpload]       = useState<UploadState>({ status: "idle" });
  const [bgUpload, setBgUpload]   = useState<UploadState>({ status: "idle" });
  const formRef                   = useRef<HTMLFormElement>(null);

  const [showProModal,    setShowProModal]    = useState(false);
  const [isSaving,  startSave]   = useTransition();

  function onColorPickerChange(val: string) { setColor(val); setHexInput(val); }
  function onHexInputChange(val: string) { setHexInput(val); if (/^#[0-9A-Fa-f]{6}$/.test(val)) setColor(val); }

  // The effective logo/bg URL: prefer fresh upload, else existing
  const effectiveLogoUrl = upload.status === "done" ? upload.url : (tenant?.logoUrl ?? "");
  const effectiveBgUrl = bgUpload.status === "done" ? bgUpload.url : (tenant?.bgImageUrl ?? "");

  function handleSave(formData: FormData) {
    setSaveState("saving"); setSaveError("");
    startSave(async () => {
      try { await updateTenantSettings(formData); setSaveState("saved"); setTimeout(() => setSaveState("idle"), 3000); }
      catch (err) { setSaveError(err instanceof Error ? err.message : "Save failed."); setSaveState("error"); }
    });
  }

  if (!tenant) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <div className="rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 py-16 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">No storefront found.</p>
          <a href="/dashboard/new" className="mt-4 inline-block text-sm text-indigo-600 dark:text-indigo-400 underline underline-offset-2">Create your first storefront →</a>
        </div>
      </div>
    );
  }

  const planLabel = tenant.plan === "hustle" ? "Hustle (Free)" : 
                    tenant.plan === "startup" ? "Startup" :
                    tenant.plan === "premium" ? "Pro" : 
                    tenant.plan === "empire" ? "Empire" : "Hustle (Free)";
  const isPremiumTier = tenant.plan !== "hustle";
  const memberSince = new Date(tenant.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });

  const [isCyclingTier, startCycleTier] = useTransition();

  // Shared input class
  const inputCls = "w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 px-4 py-3 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600 focus:border-indigo-400 focus:bg-white dark:focus:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-500/30 transition-all";
  const sectionCls = "rounded-2xl border border-gray-100 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm overflow-hidden";
  const headerCls  = "px-6 py-4 border-b border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-white/5 flex items-center gap-2";

  return (
    <>
      {showProModal    && <ProModal onClose={() => setShowProModal(false)} />}
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="bg-purple-50 dark:bg-purple-900/20 border-2 border-purple-200 dark:border-purple-800 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div>
            <h3 className="font-bold text-purple-900 dark:text-purple-300 flex items-center gap-2">
              <Zap className="w-5 h-5" /> Dev Mode Tools
            </h3>
            <p className="text-xs text-purple-700 dark:text-purple-400 mt-1">Currently on: <strong>{planLabel}</strong>. Click the button to cycle your database tier and test locked features.</p>
          </div>
          <button
            type="button"
            disabled={isCyclingTier}
            onClick={() => {
              import("@/app/actions/tenant").then(m => {
                startCycleTier(async () => {
                  await m.cycleDevTier();
                });
              });
            }}
            className="px-5 py-2.5 text-sm font-bold rounded-xl bg-purple-600 text-white hover:bg-purple-500 hover:scale-105 active:scale-95 transition-all shadow-md shadow-purple-500/30 disabled:opacity-50 whitespace-nowrap"
          >
            {isCyclingTier ? "Cycling..." : "Cycle Tier"}
          </button>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Manage your storefront identity, subscription, and account.</p>
        </div>

        <section className={sectionCls}>
          <div className={headerCls}>
            <LayoutTemplate className="h-4 w-4 text-indigo-500" />
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Storefront Layout</h2>
          </div>
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">Strict Block-Stacking Editor</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 max-w-sm">
                Customize your live storefront using our new visual layout editor. Add, rearrange, and modify blocks instantly.
              </p>
            </div>
            <Link
              href="/dashboard/settings/editor"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 px-4 py-2.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-all border border-indigo-200 dark:border-indigo-500/20"
            >
              Open Editor →
            </Link>
          </div>
        </section>

        <section className={sectionCls}>
          <div className={headerCls}>
            <Palette className="h-4 w-4 text-indigo-500" />
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Brand Identity</h2>
          </div>

          <form ref={formRef} action={handleSave} className="p-6 space-y-5">
            <input type="hidden" name="themeColor" value={color} />
            <input type="hidden" name="logoUrl" value={effectiveLogoUrl} />
            <input type="hidden" name="bgImageUrl" value={effectiveBgUrl} />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-slate-300">
                  <ImageIcon className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                  Business Logo
                  <span className="text-xs font-normal text-gray-400 dark:text-slate-500">Optional</span>
                </label>
                <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 dark:bg-white/10 px-2.5 py-0.5 text-xs font-medium text-gray-500 dark:text-slate-400">
                  <UploadCloud className="h-3 w-3" />
                  Max 4 MB · PNG / SVG / WEBP
                </span>
              </div>

              {tenant.logoUrl && upload.status === "idle" && (
                <div className="flex items-center gap-3 rounded-xl border border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/5 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tenant.logoUrl} alt="Current logo" className="h-14 w-14 rounded-xl object-contain border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-800 flex-shrink-0 p-1" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-600 dark:text-slate-300">Current logo</p>
                    <p className="text-xs text-indigo-500 dark:text-indigo-400 mt-1">Upload a new logo below to replace it.</p>
                  </div>
                </div>
              )}

              {(upload.status === "idle" || upload.status === "uploading" || upload.status === "error") && (
                <div className="relative">
                  <UploadDropzone
                    endpoint="productImage"
                    onUploadBegin={() => setUpload({ status: "uploading", progress: 0 })}
                    onUploadProgress={(progress) => setUpload({ status: "uploading", progress })}
                    onClientUploadComplete={(res) => {
                      const file = res?.[0];
                      if (file) setUpload({ status: "done", url: file.url, name: file.name });
                    }}
                    onUploadError={(err) => setUpload({ status: "error", message: err.message })}
                    appearance={{
                      container: "border-2 border-dashed border-gray-200 dark:border-white/10 rounded-xl bg-gray-50/50 dark:bg-white/5 hover:border-indigo-300 dark:hover:border-indigo-500/40 hover:bg-indigo-50/30 dark:hover:bg-indigo-500/5 transition-all duration-200 cursor-pointer",
                      uploadIcon: "text-gray-300 dark:text-slate-600",
                      label: "text-sm text-gray-500 dark:text-slate-400 font-medium",
                      allowedContent: "hidden",
                      button: "bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-semibold px-4 py-2 transition-colors",
                    }}
                  />
                  {upload.status === "uploading" && (
                    <div className="mt-2 space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-slate-500">
                        <span className="flex items-center gap-1.5"><Loader2 className="h-3 w-3 animate-spin text-indigo-500" />Uploading…</span>
                        <span className="tabular-nums font-semibold text-indigo-600">{upload.progress}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-white/10 overflow-hidden">
                        <div className="h-full rounded-full bg-indigo-500 transition-all duration-300" style={{ width: `${upload.progress}%` }} />
                      </div>
                    </div>
                  )}
                  {upload.status === "error" && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-500">
                      <XCircle className="h-4 w-4 flex-shrink-0" />{upload.message} — please try again.
                    </p>
                  )}
                </div>
              )}

              {upload.status === "done" && (
                <div className="flex items-center gap-4 rounded-xl border border-emerald-100 dark:border-emerald-900/30 bg-emerald-50 dark:bg-emerald-900/10 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={upload.url} alt="New logo" className="h-14 w-14 rounded-xl object-contain border border-emerald-200 dark:border-emerald-700 bg-white dark:bg-gray-800 flex-shrink-0 p-1" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                      <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-400">Logo ready</p>
                    </div>
                    <p className="text-xs text-emerald-600 dark:text-emerald-500 truncate">{upload.name}</p>
                  </div>
                  <button type="button" onClick={() => setUpload({ status: "idle" })} aria-label="Remove new logo" className="rounded-lg p-1.5 text-emerald-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors flex-shrink-0">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="businessName" className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-slate-300">
                <Tag className="h-4 w-4 text-gray-400 dark:text-slate-500" />Store Name<span className="text-rose-400" aria-hidden="true">*</span>
              </label>
              <input id="businessName" name="businessName" type="text" required defaultValue={tenant.businessName} className={inputCls} />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="whatsappNumber" className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-slate-300">
                <Phone className="h-4 w-4 text-gray-400 dark:text-slate-500" />WhatsApp Number
                <span className="ml-auto text-xs font-normal text-gray-400 dark:text-slate-500">Optional</span>
              </label>
              <input id="whatsappNumber" name="whatsappNumber" type="tel" defaultValue={tenant.whatsappNumber ?? ""} placeholder="+2348012345678" className={inputCls} />
              <p className="text-xs text-gray-400 dark:text-slate-600">Used for the WhatsApp Order button on food storefronts.</p>
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-slate-300">
                <Palette className="h-4 w-4 text-gray-400 dark:text-slate-500" />Theme Colour
              </label>
              <div className="flex items-center gap-3">
                <label className="relative h-11 w-14 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden cursor-pointer hover:border-indigo-400 transition-colors shadow-sm" aria-label="Pick a colour">
                  <input type="color" value={color} onChange={(e) => onColorPickerChange(e.target.value)} className="absolute inset-0 h-full w-full opacity-0 cursor-pointer" />
                  <div className="absolute inset-0 rounded-xl" style={{ background: color }} />
                </label>
                <input type="text" value={hexInput} maxLength={7} onChange={(e) => onHexInputChange(e.target.value)} placeholder="#6366f1"
                  className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 px-4 py-3 text-sm font-mono text-gray-900 dark:text-gray-100 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-500/30 transition-all" />
                <div className="h-11 w-24 rounded-xl flex items-center justify-center text-xs font-bold text-white shadow-sm flex-shrink-0"
                  style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}>Preview</div>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-white/10">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-slate-300">
                  <ImageIcon className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                  Storefront Background
                  <span className="text-xs font-normal text-gray-400 dark:text-slate-500">Optional</span>
                </label>
              </div>

              <div className="flex gap-2 mb-2">
                <input 
                  type="url" 
                  placeholder="Or paste an image URL..." 
                  className={inputCls}
                  value={effectiveBgUrl}
                  onChange={(e) => setBgUpload({ status: "done", url: e.target.value, name: "Custom URL" })}
                />
                {effectiveBgUrl && (
                  <button type="button" onClick={() => setBgUpload({ status: "idle" })} className="px-4 py-2 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-xl border border-rose-200 dark:border-rose-900/50 hover:bg-rose-100 transition-colors">
                    Clear
                  </button>
                )}
              </div>

              {effectiveBgUrl && (
                <div className="flex items-center gap-3 rounded-xl border border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/5 p-3 mb-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={effectiveBgUrl} alt="Background Preview" className="h-14 w-14 rounded-xl object-cover border border-gray-200 dark:border-white/10 bg-black flex-shrink-0 p-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-600 dark:text-slate-300">Current Background</p>
                    <p className="text-xs text-indigo-500 dark:text-indigo-400 mt-1 truncate">{effectiveBgUrl}</p>
                  </div>
                </div>
              )}

              {(bgUpload.status === "idle" || bgUpload.status === "uploading" || bgUpload.status === "error") && (
                <div className="relative">
                  <UploadDropzone
                    endpoint="productImage"
                    onUploadBegin={() => setBgUpload({ status: "uploading", progress: 0 })}
                    onUploadProgress={(progress) => setBgUpload({ status: "uploading", progress })}
                    onClientUploadComplete={(res) => {
                      const file = res?.[0];
                      if (file) setBgUpload({ status: "done", url: file.url, name: file.name });
                    }}
                    onUploadError={(err) => setBgUpload({ status: "error", message: err.message })}
                    appearance={{
                      container: "border-2 border-dashed border-gray-200 dark:border-white/10 rounded-xl bg-gray-50/50 dark:bg-white/5 hover:border-indigo-300 dark:hover:border-indigo-500/40 hover:bg-indigo-50/30 dark:hover:bg-indigo-500/5 transition-all duration-200 cursor-pointer p-4",
                      uploadIcon: "text-gray-300 dark:text-slate-600 w-6 h-6",
                      label: "text-sm text-gray-500 dark:text-slate-400 font-medium",
                      allowedContent: "hidden",
                      button: "bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-semibold px-4 py-2 transition-colors",
                    }}
                  />
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="subdomain" className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-slate-300">
                <Globe className="h-4 w-4 text-gray-400 dark:text-slate-500" />Subdomain
                <span className="ml-auto text-xs font-normal text-gray-400 dark:text-slate-500">Read-only</span>
              </label>
              <div className="flex items-center rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden bg-gray-100 dark:bg-gray-800">
                <span className="px-4 py-3 text-sm text-gray-400 dark:text-slate-500 border-r border-gray-200 dark:border-gray-700 select-none whitespace-nowrap">https://</span>
                <input id="subdomain" type="text" readOnly value={tenant.domain} className="flex-1 bg-gray-100 dark:bg-gray-800 px-3 py-3 text-sm font-mono text-gray-600 dark:text-slate-400 outline-none cursor-default" />
                <span className="px-4 py-3 text-sm text-gray-400 dark:text-slate-500 border-l border-gray-200 dark:border-gray-700 select-none whitespace-nowrap">.kings-web.com</span>
              </div>
              <p className="text-xs text-gray-400 dark:text-slate-600">Contact support to change your subdomain.</p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-white/10">
              {saveState === "error"  && <p className="text-xs text-rose-500 flex items-center gap-1.5"><AlertTriangle className="h-3.5 w-3.5" />{saveError}</p>}
              {saveState === "saved"  && <p className="text-xs text-emerald-600 flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5" />Changes saved!</p>}
              {(saveState === "idle" || saveState === "saving") && <span />}
              <button id="save-settings-btn" type="submit" disabled={isSaving || upload.status === "uploading"}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-md shadow-indigo-500/20">
                {isSaving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : "Save Changes"}
              </button>
            </div>
          </form>
        </section>

        <section className={sectionCls}>
          <div className={headerCls}>
            <Crown className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Subscription Plan</h2>
          </div>
          <div className="p-6">
            <div className="flex items-start justify-between gap-4 p-4 rounded-xl border border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-white/5 mb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${isPremiumTier ? "bg-gradient-to-r from-amber-400 to-orange-400 text-white" : "bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-slate-400"}`}>
                    {isPremiumTier ? <Crown className="h-3 w-3" /> : <Zap className="h-3 w-3" />}{planLabel}
                  </span>
                </div>
                <p className="text-sm text-gray-500 dark:text-slate-400">Member since <span className="font-medium text-gray-700 dark:text-slate-200">{memberSince}</span></p>
                <ul className="mt-3 space-y-1.5 text-xs text-gray-500 dark:text-slate-500">
                  {isPremiumTier ? (
                    <><li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />Custom domain</li><li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />Unlimited products</li><li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />Priority support</li></>
                  ) : (
                    <><li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />Up to 10 products</li><li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />Paystack checkout</li><li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-gray-300 dark:text-slate-600" />Custom domain (Pro)</li></>
                  )}
                </ul>
              </div>
              
            </div>
          </div>
        </section>

        <section className="rounded-2xl border-2 border-rose-200 dark:border-rose-900/50 bg-white dark:bg-white/5 shadow-sm overflow-hidden" aria-label="Danger zone">
          <div className="px-6 py-4 border-b border-rose-100 dark:border-rose-900/30 bg-rose-50/50 dark:bg-rose-900/10 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-500" />
            <h2 className="text-sm font-semibold text-rose-700 dark:text-rose-400">Danger Zone</h2>
          </div>
          <div className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">Delete this store</p>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5 max-w-sm">
                  Permanently removes <strong>{tenant.businessName}</strong> and all associated products, orders, and revenue data. This action cannot be reversed.
                </p>
              </div>
              <DeleteStoreButton storeName={tenant.businessName} tenantId={tenant.id} />
            </div>
          </div>
        </section>

        <DeveloperSettings tenant={tenant} />
      </div>
    </>
  );
}
