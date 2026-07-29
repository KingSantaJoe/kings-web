"use client";

import { useState } from "react";
import { updateStoreConfig } from "./actions";
import { 
  Save, CheckCircle2, Lock, ArrowUp, ArrowDown, Trash2, Plus, 
  LayoutTemplate, AlertTriangle, Code, GripVertical,
  Monitor, Smartphone, ChevronLeft, X, Shield, Crown, Zap, Rocket,
  AlignLeft, AlignCenter, AlignRight, Wand2
} from "lucide-react";
import { AIGeneratorButton } from "@/components/AIGeneratorButton";
import Link from "next/link";
import { BLOCK_LIBRARY, StoreBlock, BlockCategory } from "@/components/blocks/types";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { hasFeature } from "@/lib/permissions";

function BlockForm({ data, onChange }: { data: any, onChange: (newData: any) => void }) {
  if (!data) return <div className="text-xs opacity-50">No config needed.</div>;

  return (
    <div className="space-y-4">
      {Object.entries(data).map(([key, value]) => {
        if (typeof value === "string") {
          const isColor = key.toLowerCase().includes("color");
          const isAlign = key.toLowerCase() === "align" || key.toLowerCase() === "alignment";
          
          if (isAlign) {
            return (
              <div key={key}>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">{key}</label>
                <div className="flex items-center bg-gray-100 dark:bg-white/5 p-1 rounded-lg">
                  {['left', 'center', 'right'].map((align) => {
                    const Icon = align === 'left' ? AlignLeft : align === 'center' ? AlignCenter : AlignRight;
                    return (
                      <button
                        key={align}
                        onClick={() => onChange({ ...data, [key]: align })}
                        className={`flex-1 flex justify-center py-1.5 rounded-md transition-all ${value === align ? 'bg-white dark:bg-[#1a2133] shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-white/10'}`}
                      >
                         <Icon className="w-4 h-4" />
                      </button>
                    )
                  })}
                </div>
              </div>
            );
          }

          return (
            <div key={key}>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">{key}</label>
              {isColor ? (
                <div className="flex gap-2">
                  <input type="color" value={value} onChange={e => onChange({ ...data, [key]: e.target.value })} className="w-9 h-9 rounded cursor-pointer border-0 p-0 flex-shrink-0 bg-transparent" />
                  <input type="text" value={value} onChange={e => onChange({ ...data, [key]: e.target.value })} className="flex-1 bg-white dark:bg-black/50 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500 font-mono" />
                </div>
              ) : (
                <input type="text" value={value} onChange={e => onChange({ ...data, [key]: e.target.value })} className="w-full bg-white dark:bg-black/50 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500" />
              )}
            </div>
          );
        }
        if (typeof value === "number") {
          return (
            <div key={key}>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">{key}</label>
              <input type="number" value={value} onChange={e => onChange({ ...data, [key]: Number(e.target.value) })} className="w-full bg-white dark:bg-black/50 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500" />
            </div>
          );
        }
        if (typeof value === "boolean") {
          return (
            <div key={key} className="flex items-center gap-2 mt-2">
              <input type="checkbox" checked={value} onChange={e => onChange({ ...data, [key]: e.target.checked })} className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer" />
              <label className="text-sm font-semibold">{key}</label>
            </div>
          );
        }
        if (Array.isArray(value)) {
          return (
            <div key={key} className="p-3 border border-gray-200 dark:border-white/10 rounded-lg bg-gray-50/50 dark:bg-white/5 space-y-4">
              <label className="block text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">{key}</label>
              <div className="space-y-4">
                {value.map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="flex-1 space-y-2 border-l-2 border-indigo-200 dark:border-indigo-500/30 pl-3">
                      {Object.entries(item).map(([subKey, subVal]) => (
                        <div key={subKey}>
                          <span className="text-[10px] font-medium text-gray-500 uppercase block mb-1">{subKey}</span>
                          <input type="text" value={String(subVal)} onChange={e => {
                            const newArray = [...value];
                            newArray[i] = { ...newArray[i], [subKey]: e.target.value };
                            onChange({ ...data, [key]: newArray });
                          }} className="w-full bg-white dark:bg-black border border-gray-200 dark:border-white/10 rounded px-2 py-1.5 text-xs outline-none focus:ring-1 focus:ring-indigo-500" />
                        </div>
                      ))}
                    </div>
                    <button onClick={() => {
                      const newArray = [...value];
                      newArray.splice(i, 1);
                      onChange({ ...data, [key]: newArray });
                    }} className="text-gray-400 hover:text-rose-500 p-1 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded shadow-sm">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
              <button onClick={() => {
                const newArray = [...value];
                const template = value.length > 0 ? { ...value[0] } : {};
                for (let k in template) template[k] = typeof template[k] === 'number' ? 0 : ""; // clear values
                newArray.push(template);
                onChange({ ...data, [key]: newArray });
              }} className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-1.5 rounded-md font-medium transition-colors">
                <Plus className="w-3 h-3" /> Add Item
              </button>
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}

interface EditorClientProps {
  tenant: any;
  initialConfig: StoreBlock[];
}

export function EditorClient({ tenant, initialConfig }: EditorClientProps) {
  const [blocks, setBlocks] = useState<StoreBlock[]>(initialConfig.length > 0 ? initialConfig : [
    {
      id: Math.random().toString(36).substr(2, 9),
      type: "SIMPLE_NAVBAR",
      data: { showLogo: true, showLinks: true }
    },
    {
      id: Math.random().toString(36).substr(2, 9),
      type: "CENTERED_HERO",
      data: { headline: `Welcome to ${tenant.businessName || "our store"}`, subtext: "Discover our amazing collection.", buttonText: "Shop Now" }
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{type: "success" | "error" | "warning", text: string} | null>(null);

  // New Contextual UI State
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [blockModes, setBlockModes] = useState<Record<string, "visual" | "json">>({});

  const hasProBlocks = hasFeature(tenant.plan, "pro_blocks");
  const hasJsonMode = hasFeature(tenant.plan, "json_mode");

  const handleSave = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      const res = await updateStoreConfig(tenant.id, blocks);
      if (res.success) {
        setMessage({ type: "success", text: "Storefront saved." });
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ type: "error", text: res.error || "Failed to update layout." });
      }
    } catch (e) {
      setMessage({ type: "error", text: "An unexpected error occurred." });
    } finally {
      setIsLoading(false);
    }
  };

  const addBlock = (def: any) => {
    if (def.tier === "pro" && !hasProBlocks) {
      setMessage({ type: "warning", text: "This is a Premium block. Please upgrade to Pro." });
      setTimeout(() => setMessage(null), 3000);
      return;
    }
    const newId = Math.random().toString(36).substr(2, 9);
    const newBlock: StoreBlock = {
      id: newId,
      type: def.type,
      data: JSON.parse(JSON.stringify(def.defaultData))
    };

    // Use real store data instead of hardcoded placeholders
    if (newBlock.data.headline === "Welcome to our store") {
      newBlock.data.headline = `Welcome to ${tenant.businessName || "our store"}`;
    }
    
    setBlocks([...blocks, newBlock]);
    setActiveBlockId(newId);
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === blocks.length - 1) return;
    const newBlocks = [...blocks];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[targetIndex];
    newBlocks[targetIndex] = temp;
    setBlocks(newBlocks);
  };

  const removeBlock = (id: string) => {
    setBlocks(blocks.filter(b => b.id !== id));
  };

  const updateBlockDataStr = (id: string, jsonData: string) => {
    try {
      const parsed = JSON.parse(jsonData);
      setBlocks(blocks.map(b => b.id === id ? { ...b, data: parsed } : b));
    } catch (e) {
      // Invalid JSON, ignore until valid
    }
  };

  const updateBlockDataObj = (id: string, objData: any) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, data: objData } : b));
  };

  const toggleMode = (id: string) => {
    setBlockModes(prev => ({ ...prev, [id]: prev[id] === "json" ? "visual" : "json" }));
  };

  const categories: BlockCategory[] = ["Header", "Hero", "Commerce", "Content", "Footer"];

  const activeBlock = blocks.find(b => b.id === activeBlockId);
  const activeBlockMode = activeBlock ? (blockModes[activeBlock.id] || "visual") : "visual";

  // Tier Badge Style mapping
  const TIER_STYLES: Record<string, { label: string, icon: any, colors: string }> = {
    hustle: { label: "HUSTLE", icon: Rocket, colors: "border-gray-200 dark:border-white/10 bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400" },
    startup: { label: "STARTUP", icon: Zap, colors: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
    premium: { label: "PRO", icon: Crown, colors: "border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" },
    empire: { label: "EMPIRE", icon: Shield, colors: "border-fuchsia-500/30 bg-gradient-to-r from-fuchsia-500/10 to-purple-500/10 text-fuchsia-600 dark:text-fuchsia-400" }
  };
  const tierStyle = TIER_STYLES[tenant.plan] || TIER_STYLES.hustle;
  const TierIcon = tierStyle.icon;

  return (
    <div className="h-[calc(100vh-64px)] -m-8 flex flex-col overflow-hidden bg-gray-50 dark:bg-[#0a0f1e] relative">
      <header className="h-14 bg-white dark:bg-[#0d1224] border-b border-gray-200 dark:border-white/10 flex items-center justify-between px-4 shrink-0 z-20">
        <div className="flex items-center gap-4 w-1/3">
          <Link href="/dashboard/settings" className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors">
            <ChevronLeft className="w-4 h-4" /> Exit Editor
          </Link>
        </div>

        <div className="flex items-center justify-center gap-1 w-1/3">
          <div className="flex items-center bg-gray-100 dark:bg-white/5 rounded-lg p-1">
            <button 
              onClick={() => setViewMode("desktop")} 
              className={`p-1.5 rounded-md transition-all ${viewMode === "desktop" ? "bg-white dark:bg-[#1a2133] shadow-sm text-gray-900 dark:text-white" : "text-gray-500 hover:text-gray-900 dark:hover:text-white"}`}
              title="Desktop View"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode("mobile")} 
              className={`p-1.5 rounded-md transition-all ${viewMode === "mobile" ? "bg-white dark:bg-[#1a2133] shadow-sm text-gray-900 dark:text-white" : "text-gray-500 hover:text-gray-900 dark:hover:text-white"}`}
              title="Mobile View"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-4 w-1/3">
          {message && (
            <span className={`text-xs font-medium flex items-center gap-1.5 ${message.type === 'success' ? 'text-emerald-600' : message.type === 'warning' ? 'text-amber-600' : 'text-rose-600'}`}>
              {message.type === 'success' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
              {message.text}
            </span>
          )}

          <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full border shadow-sm ${tierStyle.colors}`}>
            <TierIcon className="w-3.5 h-3.5 opacity-80" />
            <span className="text-[10px] font-black tracking-widest">{tierStyle.label}</span>
          </div>
          
          <AIGeneratorButton tenantId={tenant.id} plan={tenant.plan} />

          <button
            onClick={handleSave}
            disabled={isLoading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-5 py-2 rounded-lg transition-all disabled:opacity-50 flex items-center gap-2 shadow-sm shadow-indigo-500/20"
          >
            {isLoading ? <span className="animate-pulse">Saving...</span> : "Save Changes"}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-72 bg-white dark:bg-[#0d1224] border-r border-gray-200 dark:border-white/10 flex flex-col shrink-0 z-10 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
          <div className="p-5 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
            <h2 className="text-sm font-bold tracking-tight text-gray-900 dark:text-white">Store Sections</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {blocks.length === 0 && (
              <div className="text-center p-6 text-sm text-gray-400 border-2 border-dashed border-gray-200 dark:border-white/10 rounded-xl">
                No sections added.
              </div>
            )}
            
            {blocks.map((block, index) => {
              const isActive = activeBlockId === block.id;
              return (
                <div 
                  key={block.id}
                  onClick={() => setActiveBlockId(block.id)}
                  className={`group relative flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30 shadow-sm' 
                      : 'bg-white dark:bg-[#1a2133]/50 border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden pr-2">
                    <div className="flex flex-col items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => { e.stopPropagation(); moveBlock(index, 'up'); }} disabled={index === 0} className="hover:text-indigo-600 disabled:opacity-30"><ArrowUp className="w-3 h-3" /></button>
                      <button onClick={(e) => { e.stopPropagation(); moveBlock(index, 'down'); }} disabled={index === blocks.length - 1} className="hover:text-indigo-600 disabled:opacity-30"><ArrowDown className="w-3 h-3" /></button>
                    </div>
                    <GripVertical className="w-4 h-4 text-gray-300 dark:text-gray-600 cursor-grab absolute left-3 opacity-0 transition-opacity" />
                    
                    <span className={`text-sm font-medium truncate ${isActive ? 'text-indigo-900 dark:text-indigo-300' : 'text-gray-700 dark:text-gray-300'}`}>
                      {block.type.replace(/_/g, ' ')}
                    </span>
                  </div>
                  
                  <button 
                    onClick={(e) => { e.stopPropagation(); removeBlock(block.id); if (isActive) setActiveBlockId(null); }} 
                    className={`p-1.5 rounded-md transition-all ${
                      isActive ? "text-indigo-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/20" 
                               : "text-gray-400 hover:text-rose-500 hover:bg-gray-100 dark:hover:bg-white/10 opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="p-4 border-t border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/5">
            <button 
              onClick={() => setIsAddModalOpen(true)} 
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-[#1a2133] text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 hover:shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" /> Add Section
            </button>
          </div>
        </aside>

        <main className="flex-1 bg-gray-100 dark:bg-[#050811] overflow-y-auto overflow-x-hidden flex flex-col relative">
          <div className="flex-1 flex justify-center items-start p-4 sm:p-8">
            <div 
              className={`light transition-colors duration-200 selection:bg-indigo-500/30 ease-[cubic-bezier(0.23,1,0.32,1)] shadow-2xl relative overflow-y-auto overflow-x-hidden text-gray-900 bg-white ${
                viewMode === "mobile" 
                  ? "w-full max-w-[400px] h-[800px] border-[12px] border-gray-900 rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.2)]" 
                  : "w-full max-w-[1200px] rounded-xl border border-gray-200 min-h-[calc(100vh-160px)] shadow-[0_10px_40px_rgba(0,0,0,0.05)]"
              }`}
              style={{ "--tenant-color": tenant.themeColor || "#6366f1" } as React.CSSProperties}
            >
              {tenant.bgImageUrl && (
                <>
                  <div 
                    className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat bg-fixed"
                    style={{ backgroundImage: `url(${tenant.bgImageUrl})` }}
                  />
                  <div className="absolute inset-0 z-0 bg-white/80 dark:bg-[#0a0f1e]/90 backdrop-blur-[2px]" />
                </>
              )}
              <div className="relative z-10 flex flex-col min-h-full">
                <BlockRenderer blocks={blocks} tenantContext={tenant} domain={tenant.domain} />
              </div>
            </div>
          </div>
        </main>

        {activeBlockId && activeBlock && (
          <aside className="w-80 bg-white dark:bg-[#0d1224] border-l border-gray-200 dark:border-white/10 flex flex-col shrink-0 animate-in slide-in-from-right-4 duration-300 shadow-[-4px_0_24px_rgba(0,0,0,0.02)] z-10">
            <div className="p-5 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white truncate pr-2 tracking-tight">
                {activeBlock.type.replace(/_/g, ' ')}
              </h3>
              <div className="flex items-center gap-2 shrink-0">
                {hasJsonMode && (
                  <button 
                    onClick={() => toggleMode(activeBlock.id)} 
                    title={activeBlockMode === "visual" ? "Switch to JSON" : "Switch to Visual"}
                    className="p-1.5 text-gray-500 hover:text-indigo-600 bg-gray-100 dark:bg-white/5 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-md transition-colors"
                  >
                    {activeBlockMode === "visual" ? <Code className="w-4 h-4"/> : <LayoutTemplate className="w-4 h-4"/>}
                  </button>
                )}
                <button 
                  onClick={() => setActiveBlockId(null)} 
                  className="p-1.5 text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-md hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4"/>
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
              {activeBlockMode === "visual" ? (
                <BlockForm data={activeBlock.data} onChange={(newData) => updateBlockDataObj(activeBlock.id, newData)} />
              ) : (
                <textarea 
                  defaultValue={JSON.stringify(activeBlock.data, null, 2)}
                  onChange={(e) => updateBlockDataStr(activeBlock.id, e.target.value)}
                  className="w-full h-full min-h-[500px] bg-gray-900 text-green-400 font-mono text-xs p-4 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner"
                  spellCheck={false}
                />
              )}
            </div>
          </aside>
        )}
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)} />
          
          <div className="bg-white dark:bg-[#0d1224] rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col relative overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-white/5">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">Add Section</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Select a block to add to your layout.</p>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-colors">
                <X className="w-6 h-6"/>
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto bg-gray-50/50 dark:bg-transparent">
              <div className="space-y-10">
                {categories.map(cat => {
                  const catBlocks = BLOCK_LIBRARY.filter(b => b.category === cat);
                  if (catBlocks.length === 0) return null;
                  return (
                    <div key={cat}>
                      <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                        {cat} <div className="h-px bg-gray-200 dark:bg-white/5 flex-1" />
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {catBlocks.map(def => (
                          <button 
                            key={def.type}
                            onClick={() => { addBlock(def); setIsAddModalOpen(false); }}
                            className="flex flex-col items-start p-5 rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1a2133] hover:border-indigo-400 hover:shadow-lg transition-all text-left relative group hover:-translate-y-1"
                          >
                            {def.tier === "pro" && !hasProBlocks && (
                              <div className="absolute top-3 right-3 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-full p-1 shadow-sm">
                                <Lock className="w-3 h-3" />
                              </div>
                            )}
                            <div className={`p-3 rounded-xl mb-4 transition-colors ${def.tier === "pro" && !hasProBlocks ? "bg-amber-50 text-amber-500 dark:bg-amber-500/10" : "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-500/20"}`}>
                              <def.icon className="w-6 h-6" />
                            </div>
                            <span className="font-semibold text-sm leading-tight text-gray-900 dark:text-gray-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {def.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
