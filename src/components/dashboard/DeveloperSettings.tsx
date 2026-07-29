"use client";

import { useState } from "react";
import { updateDeveloperSettings } from "@/app/dashboard/settings/actions";
import { Terminal, Key, Globe, Cpu } from "lucide-react";

interface DeveloperSettingsProps {
  tenant: {
    id: string;
    isDeveloperMode: boolean;
    customApiKey: string | null;
    customApiEndpoint: string | null;
    preferredModel: string | null;
  };
}

export function DeveloperSettings({ tenant }: DeveloperSettingsProps) {
  const [isDevMode, setIsDevMode] = useState(tenant.isDeveloperMode);
  const [apiKey, setApiKey] = useState(tenant.customApiKey || "");
  const [endpoint, setEndpoint] = useState(tenant.customApiEndpoint || "");
  const [model, setModel] = useState(tenant.preferredModel || "");
  
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error", text: string } | null>(null);

  const handleSave = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      const res = await updateDeveloperSettings(tenant.id, {
        isDeveloperMode: isDevMode,
        customApiKey: apiKey || null,
        customApiEndpoint: endpoint || null,
        preferredModel: model || null,
      });

      if (res.success) {
        setMessage({ type: "success", text: "Developer settings saved successfully." });
      } else {
        setMessage({ type: "error", text: res.error || "Failed to save settings." });
      }
    } catch (error) {
      setMessage({ type: "error", text: "An unexpected error occurred." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/30 dark:bg-indigo-900/10 shadow-sm overflow-hidden mt-8">
      <div className="px-6 py-4 border-b border-indigo-100 dark:border-indigo-900/30 bg-indigo-50/50 dark:bg-indigo-900/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-sm font-semibold text-indigo-900 dark:text-indigo-300">Developer Mode (BYOK)</h2>
        </div>
        
        <label className="relative inline-flex items-center cursor-pointer">
          <input 
            type="checkbox" 
            className="sr-only peer" 
            checked={isDevMode}
            onChange={(e) => setIsDevMode(e.target.checked)}
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
        </label>
      </div>

      <div className="p-6">
        <p className="text-sm text-gray-600 dark:text-slate-400 mb-6 max-w-2xl">
          Override the default King's Web multi-agent pipeline with your own custom LLM endpoint, API keys, and models. Use OpenRouter, a local Ollama instance, or any OpenAI-compatible API.
        </p>

        {isDevMode && (
          <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                <Globe className="w-4 h-4 text-gray-400" />
                Custom API Endpoint
              </label>
              <input 
                type="text" 
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                placeholder="e.g., https://openrouter.ai/api/v1/chat/completions"
                className="w-full bg-white dark:bg-[#0a0f1e] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                <Key className="w-4 h-4 text-gray-400" />
                Custom API Key
              </label>
              <input 
                type="password" 
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full bg-white dark:bg-[#0a0f1e] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                <Cpu className="w-4 h-4 text-gray-400" />
                Preferred Model
              </label>
              <input 
                type="text" 
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g., meta-llama/llama-3-70b-instruct"
                className="w-full bg-white dark:bg-[#0a0f1e] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
              />
            </div>
            
            <div className="pt-2 flex items-center justify-between">
              <div className="text-sm">
                {message && (
                  <span className={message.type === "success" ? "text-emerald-600 dark:text-emerald-400 font-medium" : "text-rose-600 dark:text-rose-400 font-medium"}>
                    {message.text}
                  </span>
                )}
              </div>
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-5 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md text-sm"
              >
                {isLoading ? "Saving..." : "Save Config"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
