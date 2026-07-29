"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Globe, ArrowLeft, Store, Loader2, AlertTriangle, Sparkles, Terminal, ChevronDown, Key, Cpu } from "lucide-react";
import { createTenant } from "@/app/actions/tenant";

export function NewStoreClient() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [loadingStatus, setLoadingStatus] = useState("");
  const [generationStage, setGenerationStage] = useState(0);
  const [generatedSiteUrl, setGeneratedSiteUrl] = useState("");
  
  // BYOK States
  const [isDevMode, setIsDevMode] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  function handleSubmit(formData: FormData) {
    setError("");
    setLoadingStatus("Provisioning store space...");
    
    startTransition(async () => {
      try {
        const businessName = formData.get("businessName") as string;
        const prompt = formData.get("prompt") as string;
        const subdomain = formData.get("subdomain") as string;
        
        if (!businessName || !subdomain || !prompt) {
          setError("Please fill in all fields.");
          setLoadingStatus("");
          return;
        }

        setGenerationStage(1);
        setLoadingStatus("Provisioning secure database space...");

        // 1. Create the Tenant first (this saves Developer settings to the DB)
        formData.set("isDeveloperMode", isDevMode ? "true" : "false");
        const res = await createTenant(formData);
        
        if (res?.error || !res.tenantId) {
          setError(res?.error || "Failed to create tenant.");
          setLoadingStatus("");
          setGenerationStage(0);
          return;
        }

        setGenerationStage(2);
        setLoadingStatus(isDevMode ? "Routing to custom LLM pipeline..." : "Orchestrating 6-stage AI generation...");

        // Start a fake progress interval to animate the bar between stage 2 and 3
        const interval = setInterval(() => {
          setGenerationStage(prev => prev < 2.9 ? prev + 0.1 : prev);
        }, 800);

        // 2. Call the AI orchestration API using the new tenant ID
        const aiResponse = await fetch("/api/generate-site", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tenantId: res.tenantId, prompt })
        });

        clearInterval(interval);

        if (!aiResponse.ok) {
          const errData = await aiResponse.json();
          setError(errData.error || "Failed to generate AI storefront. The store was created, but AI failed. Check Developer Settings.");
          setLoadingStatus("");
          setGenerationStage(0);
          return;
        }

        setGenerationStage(3);
        setLoadingStatus("Storefront generated successfully!");

        const rootDomain = formData.get("rootDomain") as string;
        let finalDomain = rootDomain;
        if (window.location.host.includes("localhost")) {
           finalDomain = ".localhost:3000";
        }
        
        const scheme = window.location.protocol;
        setGeneratedSiteUrl(`${scheme}//${subdomain}${finalDomain}`);

      } catch (err) {
        setError("An unexpected error occurred. Please try again.");
        setLoadingStatus("");
        setGenerationStage(0);
      }
    });
  }

  return (
    <div className="min-h-full relative text-gray-900 dark:text-white">
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-50 dark:opacity-100"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99,102,241,0.15) 0%, transparent 70%), radial-gradient(ellipse 50% 40% at 85% 80%, rgba(139,92,246,0.10) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 px-6 py-8 max-w-2xl mx-auto">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-8 group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-100 dark:border-indigo-500/30 mb-4">
            <Sparkles className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            AI Storefront Builder
          </h1>
          <p className="mt-2 text-gray-500 dark:text-slate-400 text-sm leading-relaxed">
            Register a new tenant on King&apos;s Web. Tell us what you want, and our AI will hand-code a stunning, unique layout. They&apos;ll be live at{" "}
            <code className="text-indigo-600 dark:text-indigo-400 font-mono text-xs">
              [subdomain].kings-web.com
            </code>{" "}
            immediately after creation.
          </p>
        </div>

        <div className="relative rounded-2xl border border-gray-200 dark:border-white/10 bg-white/80 dark:bg-white/5 backdrop-blur-sm p-8 shadow-sm dark:shadow-none overflow-hidden">
          {isPending && (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/95 dark:bg-[#0d1224]/95 backdrop-blur-md">
              <div className="flex items-center justify-center mb-10">
                <div className={`h-14 w-14 rounded-full flex items-center justify-center transition-all duration-700 ${generationStage >= 1 ? 'bg-indigo-600 text-white shadow-[0_0_30px_rgba(79,70,229,0.5)] scale-110' : 'bg-gray-100 dark:bg-white/5 text-gray-400'}`}>
                   <Store className="h-6 w-6" />
                </div>
                <div className="w-12 h-1 mx-2 rounded-full overflow-hidden bg-gray-100 dark:bg-white/5 relative">
                   <div className="absolute top-0 left-0 h-full bg-indigo-500 transition-all duration-1000 ease-in-out" style={{ width: generationStage >= 2 ? '100%' : '0%' }} />
                </div>
                <div className={`h-14 w-14 rounded-full flex items-center justify-center transition-all duration-700 ${generationStage >= 2 ? 'bg-purple-600 text-white shadow-[0_0_30px_rgba(147,51,234,0.5)] scale-110' : 'bg-gray-100 dark:bg-white/5 text-gray-400'}`}>
                   <Cpu className="h-6 w-6" />
                </div>
                <div className="w-12 h-1 mx-2 rounded-full overflow-hidden bg-gray-100 dark:bg-white/5 relative">
                   <div className="absolute top-0 left-0 h-full bg-purple-500 transition-all duration-1000 ease-in-out" style={{ width: generationStage >= 3 ? '100%' : '0%' }} />
                </div>
                <div className={`h-14 w-14 rounded-full flex items-center justify-center transition-all duration-700 ${generationStage >= 3 ? 'bg-emerald-500 text-white shadow-[0_0_30px_rgba(16,185,129,0.5)] scale-110' : 'bg-gray-100 dark:bg-white/5 text-gray-400'}`}>
                   <Globe className="h-6 w-6" />
                </div>
              </div>
              
              <div className="w-64 bg-gray-100 dark:bg-white/5 rounded-full h-2 mb-6 overflow-hidden">
                 <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 h-full rounded-full transition-all duration-300 ease-out" style={{ width: `${Math.min((generationStage / 3) * 100, 100)}%` }} />
              </div>

              <div className="flex flex-col items-center">
                <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                  {generationStage === 1 && "Creating your space..."}
                  {generationStage >= 2 && generationStage < 3 && "AI Agents are working..."}
                  {generationStage >= 3 && "Done!"}
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400 animate-pulse">
                  {loadingStatus}
                </p>
                
                {generatedSiteUrl && (
                  <div className="mt-8 flex items-center gap-4 animate-in fade-in slide-in-from-bottom-4">
                    <Link
                      href="/dashboard"
                      className="rounded-xl border border-gray-200 dark:border-white/10 px-6 py-3 text-sm font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-all"
                    >
                      Return to Dashboard
                    </Link>
                    <a
                      href={generatedSiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500 shadow-lg shadow-indigo-500/25 transition-all"
                    >
                      <Globe className="h-4 w-4" />
                      Open Storefront
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          <form action={handleSubmit} className={`space-y-6 ${generatedSiteUrl ? "hidden" : ""}`}>
            {error && (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 p-4 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-rose-500 dark:text-rose-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-rose-700 dark:text-rose-200 leading-relaxed">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <label
                htmlFor="businessName"
                className="block text-sm font-medium text-gray-700 dark:text-slate-300"
              >
                Store Name
                <span className="text-rose-500 dark:text-rose-400 ml-1" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <input
                  id="businessName"
                  name="businessName"
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Adunni Fabrics"
                  className="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500
                             focus:border-indigo-500 focus:bg-white dark:focus:border-indigo-500/60 dark:focus:bg-white/8 focus:outline-none focus:ring-2 focus:ring-indigo-500/20
                             transition-all duration-200"
                />
              </div>
              <p className="text-xs text-gray-500 dark:text-slate-500">
                The public-facing business name shown on the storefront.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="subdomain"
                className="block text-sm font-medium text-gray-700 dark:text-slate-300"
              >
                Store Subdomain
                <span className="text-rose-500 dark:text-rose-400 ml-1" aria-hidden="true">*</span>
              </label>
              <div className="flex items-center rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 overflow-hidden
                              focus-within:border-indigo-500 dark:focus-within:border-indigo-500/60 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all duration-200">
                <div className="flex items-center gap-2 px-3 py-3 border-r border-gray-200 dark:border-white/10 shrink-0 bg-gray-50 dark:bg-transparent">
                  <Globe className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                </div>
                <input
                  id="subdomain"
                  name="subdomain"
                  type="text"
                  required
                  pattern="[a-zA-Z0-9-]+"
                  placeholder="adunni-fabrics"
                  className="flex-1 bg-transparent px-3 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none"
                />
                <select
                  name="rootDomain"
                  className="px-2 py-3 text-xs font-medium text-gray-600 dark:text-slate-300 shrink-0 border-l border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 focus:outline-none appearance-none cursor-pointer hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                >
                  <option value=".kings-web.com">.kings-web.com</option>
                  <option value=".kings-web.store">.kings-web.store (Premium)</option>
                  <option value=".kings-web.shop">.kings-web.shop (Premium)</option>
                  <option value=".kings-web.ai">.kings-web.ai (Premium)</option>
                </select>
              </div>
              <p className="text-xs text-gray-500 dark:text-slate-500">
                Lowercase letters, numbers, and hyphens only. Cannot be changed later.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="businessType"
                className="block text-sm font-medium text-gray-700 dark:text-slate-300"
              >
                Business Type
                <span className="text-rose-500 dark:text-rose-400 ml-1" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <select
                  id="businessType"
                  name="businessType"
                  required
                  className="w-full appearance-none rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 pr-10 text-sm text-gray-900 dark:text-white
                             focus:border-indigo-500 focus:bg-white dark:focus:border-indigo-500/60 dark:focus:bg-white/8 focus:outline-none focus:ring-2 focus:ring-indigo-500/20
                             transition-all duration-200"
                >
                  <option value="General">General Retail</option>
                  <option value="Fashion">Fashion & Apparel</option>
                  <option value="Tech">Tech & Gadgets</option>
                  <option value="Food">Food & Beverage</option>
                  <option value="Service">Services</option>
                </select>
                <ChevronDown className="absolute right-3 top-3.5 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="logoUrl"
                className="block text-sm font-medium text-gray-700 dark:text-slate-300"
              >
                Logo URL (Optional)
              </label>
              <div className="relative">
                <input
                  id="logoUrl"
                  name="logoUrl"
                  type="url"
                  placeholder="https://example.com/logo.png"
                  className="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500
                             focus:border-indigo-500 focus:bg-white dark:focus:border-indigo-500/60 dark:focus:bg-white/8 focus:outline-none focus:ring-2 focus:ring-indigo-500/20
                             transition-all duration-200"
                />
              </div>
              <p className="text-xs text-gray-500 dark:text-slate-500">
                A direct link to your store's logo image.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="prompt"
                className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-slate-300"
              >
                <Sparkles className="h-4 w-4 text-indigo-500" />
                Describe your brand and desired website vibe
                <span className="text-rose-500 dark:text-rose-400 ml-1" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <textarea
                  id="prompt"
                  name="prompt"
                  required
                  rows={3}
                  placeholder="e.g. A cyberpunk-themed tech store with glowing neon green accents, dark backgrounds, and futuristic fonts."
                  className="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500
                             focus:border-indigo-500 focus:bg-white dark:focus:border-indigo-500/60 dark:focus:bg-white/8 focus:outline-none focus:ring-2 focus:ring-indigo-500/20
                             transition-all duration-200 resize-none"
                />
              </div>
              <p className="text-xs text-gray-500 dark:text-slate-500">
                Our AI will parse this description to generate a unique, hand-coded storefront layout. Be as descriptive as you like!
              </p>
            </div>

            <div className="pt-2">
              <button 
                type="button" 
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
              >
                <Terminal className="w-4 h-4" />
                {showAdvanced ? "Hide Developer Mode (BYOK)" : "Developer Mode (BYOK)"}
                <ChevronDown className={`w-4 h-4 transition-transform ${showAdvanced ? "rotate-180" : ""}`} />
              </button>

              {showAdvanced && (
                <div className="mt-4 p-5 rounded-xl border border-indigo-200 dark:border-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-500/5 space-y-4 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-900 dark:text-white">Enable Custom LLM Pipeline</label>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        name="isDeveloperMode"
                        className="sr-only peer" 
                        checked={isDevMode}
                        onChange={(e) => setIsDevMode(e.target.checked)}
                      />
                      <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  {isDevMode && (
                    <div className="space-y-4 pt-2">
                      <div>
                        <label className="flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                          <Globe className="w-3.5 h-3.5" /> API Endpoint
                        </label>
                        <input name="customApiEndpoint" type="text" placeholder="https://openrouter.ai/api/v1/chat/completions" className="w-full bg-white dark:bg-[#0a0f1e] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                      </div>
                      <div>
                        <label className="flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                          <Key className="w-3.5 h-3.5" /> API Key
                        </label>
                        <input name="customApiKey" type="password" placeholder="sk-..." className="w-full bg-white dark:bg-[#0a0f1e] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                      </div>
                      <div>
                        <label className="flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                          <Cpu className="w-3.5 h-3.5" /> Model Name
                        </label>
                        <input name="preferredModel" type="text" placeholder="meta-llama/llama-3-70b-instruct" className="w-full bg-white dark:bg-[#0a0f1e] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 dark:border-white/10" />

            <div className="flex items-center justify-between gap-4">
              <Link
                href="/dashboard"
                className="rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-5 py-2.5 text-sm font-medium text-gray-600 dark:text-slate-300
                           hover:bg-gray-50 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white transition-all duration-200"
              >
                Cancel
              </Link>
              <button
                id="create-storefront-btn"
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white
                           hover:bg-indigo-500 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-transparent
                           disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-200 shadow-md dark:shadow-lg shadow-indigo-500/25"
              >
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {isPending ? loadingStatus || "Generating..." : "Generate Storefront"}
              </button>
            </div>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-gray-500 dark:text-slate-600">
          The storefront will be created on the{" "}
          <span className="text-gray-700 dark:text-slate-500">Hustle</span> plan and can be upgraded in Settings.
        </p>
      </div>
    </div>
  );
}
