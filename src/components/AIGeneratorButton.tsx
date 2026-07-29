"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, X, Loader2 } from "lucide-react";
import { generateStorefrontWithAI } from "@/app/actions/ai";

export function AIGeneratorButton({ tenantId, plan }: { tenantId: string, plan: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Temporary local permission check just for UI, server validates too
  const hasAIAccess = plan === "premium" || plan === "empire";

  if (!hasAIAccess) {
    return (
      <button 
        disabled
        className="bg-gray-100 dark:bg-white/5 text-gray-400 dark:text-gray-500 text-sm font-medium px-4 py-2 rounded-lg flex items-center gap-2 cursor-not-allowed border border-gray-200 dark:border-white/5"
        title="AI Generation requires Premium tier"
      >
        <Sparkles className="w-4 h-4" />
        <span className="hidden md:inline">AI Generator (Locked)</span>
      </button>
    );
  }

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    
    try {
      const res = await generateStorefrontWithAI(prompt, tenantId);
      if (res.error) {
        setError(res.error);
        setIsGenerating(false);
      } else {
        // Success
        setIsOpen(false);
        setPrompt("");
        setIsGenerating(false);
        // Refresh the page so EditorClient picks up the new config from DB
        router.refresh();
      }
    } catch (err: any) {
      setError("An unexpected error occurred.");
      setIsGenerating(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-600 hover:to-fuchsia-600 text-white text-sm font-bold px-4 py-2 rounded-lg transition-all flex items-center gap-2 shadow-sm shadow-fuchsia-500/20"
      >
        <Sparkles className="w-4 h-4" />
        <span className="hidden md:inline">Generate with AI</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !isGenerating && setIsOpen(false)} />
          <div className="relative bg-white dark:bg-[#0d1224] w-full max-w-md rounded-2xl shadow-2xl border border-gray-200 dark:border-white/10 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-fuchsia-500">
                <Sparkles className="w-5 h-5" />
                <h3 className="font-bold text-gray-900 dark:text-white">AI Storefront Generator</h3>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                disabled={isGenerating}
                className="text-gray-400 hover:text-gray-900 dark:hover:text-white disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleGenerate} className="p-6">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Describe the kind of store you want to build. Our AI will instantly generate the blocks, copy, and layout for you.
              </p>
              
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={isGenerating}
                placeholder="e.g. Build me a sleek, minimal tech store with a dark theme and infinite marquee..."
                className="w-full h-32 px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-black/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-fuchsia-500 outline-none resize-none mb-4 disabled:opacity-50"
                autoFocus
              />
              
              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-sm border border-red-100 dark:border-red-500/20">
                  {error}
                </div>
              )}
              
              <button
                type="submit"
                disabled={isGenerating || !prompt.trim()}
                className="w-full bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-600 hover:to-fuchsia-600 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating Layout...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate Layout
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
