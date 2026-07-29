"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useEffect, useRef, useState } from "react";

export default function MarketingHomePage() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeTab, setActiveTab] = useState<string | null>(null);
  
  // Domain Search States
  const [placeholderText, setPlaceholderText] = useState("");
  const [userInput, setUserInput] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  
  const [selectedTheme, setSelectedTheme] = useState<{name: string, description: string, imageSrc: string} | null>(null);
  const [deviceName, setDeviceName] = useState("Web");

  useEffect(() => {
    const getDevice = () => {
      if (typeof navigator === "undefined") return "Web";
      const ua = navigator.userAgent;
      if (/iPad|iPhone|iPod/.test(ua)) return "iOS";
      if (/android/i.test(ua)) return "Android";
      if (/Mac/i.test(ua)) return "macOS";
      if (/Win/i.test(ua)) return "Windows";
      if (/Linux/i.test(ua)) return "Linux";
      return "Web";
    };
    setDeviceName(getDevice());
  }, []);

  // Typewriter Domain Search Effect
  useEffect(() => {
    const domains = ["my-portfolio.kings-web.com", "adunni-cobbler.kings-web.com", "tech-hub.kings-web.com"];
    let i = 0;
    let j = 0;
    let isDeleting = false;
    let timeoutId: NodeJS.Timeout;

    const type = () => {
      const currentDomain = domains[i % domains.length];
      
      if (isDeleting) {
        setPlaceholderText(currentDomain.substring(0, j - 1));
        j--;
      } else {
        setPlaceholderText(currentDomain.substring(0, j + 1));
        j++;
      }

      let typeSpeed = isDeleting ? 30 : 70;

      if (!isDeleting && j === currentDomain.length) {
        typeSpeed = 2000; // Pause at end
        isDeleting = true;
      } else if (isDeleting && j === 0) {
        isDeleting = false;
        i++;
        typeSpeed = 500; // Pause before typing next
      }

      timeoutId = setTimeout(type, typeSpeed);
    };

    timeoutId = setTimeout(type, 500);
    return () => clearTimeout(timeoutId);
  }, []);

  // Domain Availability Debounce Effect
  useEffect(() => {
    setIsAvailable(null); // Reset on typing
    
    if (userInput.trim().length > 3) {
      const handler = setTimeout(async () => {
        setIsChecking(true);
        try {
          let domainToCheck = userInput.trim().toLowerCase();
          if (!domainToCheck.includes('.')) {
            domainToCheck += '.com';
          }
          
          const res = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domainToCheck)}`);
          const data = await res.json();
          
          if (data.Status === 3) {
            setIsAvailable(true); // NXDOMAIN (Available)
          } else {
            setIsAvailable(false); // Found (Unavailable)
          }
        } catch (error) {
          console.error("DNS check failed", error);
          setIsAvailable(null);
        } finally {
          setIsChecking(false);
        }
      }, 500);

      return () => clearTimeout(handler);
    } else {
      setIsChecking(false);
    }
  }, [userInput]);

  // Canvas Network Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles: { x: number; y: number; vx: number; vy: number }[] = [];
    let animationFrameId: number;

    const init = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particles = [];
      const particleCount = window.innerWidth < 768 ? 35 : 70;
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.8,
        });
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const isDark = document.documentElement.classList.contains("dark");
      const nodeColor = isDark ? "rgba(99, 102, 241, 0.8)" : "rgba(79, 70, 229, 0.4)"; 
      const lineColorBase = isDark ? "99, 102, 241" : "79, 70, 229";

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = nodeColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${lineColorBase}, ${(1 - dist / 150) * 0.5})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    init();
    animate();

    const handleResize = () => init();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <main className="relative overflow-hidden min-h-screen bg-slate-50 dark:bg-[#0a0a1a] text-slate-900 dark:text-slate-200 font-sans selection:bg-indigo-500/30 transition-colors duration-300">
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scroll-marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll-marquee {
          animation: scroll-marquee 60s linear infinite;
        }
        /* Custom scrollbar for modal */
        .modal-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .modal-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .modal-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(156, 163, 175, 0.3);
          border-radius: 20px;
        }
      `}} />

      <canvas 
        ref={canvasRef} 
        id="network-web" 
        className="absolute inset-0 z-0 opacity-50 pointer-events-none" 
      />

      {/* Subtle top glow to anchor the background */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] rounded-full bg-indigo-500/5 dark:bg-indigo-600/10 blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/4 z-0" />

      <nav className="relative z-20 flex items-center justify-between px-6 lg:px-12 py-6 border-b border-slate-200/50 dark:border-white/5 bg-white/80 dark:bg-[#0a0a1a]/80 backdrop-blur-md transition-colors duration-300">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <span className="text-white font-extrabold text-lg leading-none font-jakarta">K</span>
          </div>
          <span className="text-xl font-bold tracking-tight font-jakarta text-slate-900 dark:text-white">
            King&apos;s Web
          </span>
        </div>
        <div className="flex items-center gap-6">
          <ThemeToggle />
          <Link
            href="/sign-in"
            className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/sign-up"
            className="hidden sm:inline-flex items-center justify-center rounded-full bg-slate-900 dark:bg-white px-5 py-2.5 text-sm font-bold text-white dark:text-black hover:bg-slate-800 dark:hover:bg-gray-200 transition-colors shadow-lg shadow-slate-900/10 dark:shadow-white/10"
          >
            Sign up
          </Link>
        </div>
      </nav>

      <section className="relative z-10 mx-auto max-w-7xl px-6 lg:px-12 pt-20 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Column (The Pitch) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-start text-left"
          >
            {/* Trust Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 px-4 py-1.5 mb-8 backdrop-blur-sm shadow-inner shadow-indigo-500/10 dark:shadow-indigo-500/20">
              <span className="text-yellow-500 dark:text-yellow-400 text-sm drop-shadow-md">⭐</span>
              <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-200 tracking-wide uppercase">
                4.9/5 from 1,000+ builders
              </span>
            </div>
            
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tighter font-jakarta mb-6 leading-[1.05]">
              <span className="text-slate-900 dark:text-white">King&apos;s Web,</span>
              <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 drop-shadow-sm">
                done right.
              </span>
            </h1>
            
            <p className="max-w-xl text-lg sm:text-xl text-slate-600 dark:text-slate-400 font-medium mb-10 leading-relaxed font-sans">
              From prompt to fully functional storefront in seconds. No code, no limits. The ultimate platform for modern creators.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Link href="/sign-up" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto rounded-full bg-slate-900 dark:bg-white px-8 py-4 text-base font-bold text-white dark:text-black transition-all hover:scale-105 hover:bg-slate-800 dark:hover:bg-gray-100 shadow-[0_0_20px_rgba(15,23,42,0.15)] dark:shadow-[0_0_20px_rgba(255,255,255,0.15)] font-sans">
                  Start Building Free
                </button>
              </Link>
              <Link href="#features" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto rounded-full border border-slate-300 dark:border-white/10 bg-white dark:bg-white/5 px-8 py-4 text-base font-bold text-slate-900 dark:text-white transition-all hover:bg-slate-50 dark:hover:bg-white/10 hover:border-slate-400 dark:hover:border-white/20 backdrop-blur-md font-sans">
                  Explore Templates
                </button>
              </Link>
            </div>
          </motion.div>

          {/* Right Column (Abstract UI Mockup) */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="relative h-[550px] w-full perspective-[1000px] hidden lg:block"
          >
            {/* Sales Chart Card */}
            <motion.div 
              animate={{ y: [-10, 10, -10] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              className="absolute top-10 right-10 w-64 h-48 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-white/5 backdrop-blur-xl p-5 shadow-2xl z-20"
            >
              <div className="h-4 w-24 bg-slate-200 dark:bg-white/10 rounded mb-4" />
              <div className="flex items-end gap-2 h-24 mt-auto">
                {[40, 70, 45, 90, 65, 100].map((h, i) => (
                  <div key={i} className="w-full bg-gradient-to-t from-indigo-500 to-purple-500 rounded-t-sm" style={{ height: `${h}%` }} />
                ))}
              </div>
            </motion.div>

            {/* Code Editor Snippet */}
            <motion.div 
              animate={{ y: [10, -10, 10] }}
              transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
              className="absolute bottom-10 left-0 w-80 rounded-2xl border border-slate-800 dark:border-white/10 bg-slate-900 dark:bg-black/60 backdrop-blur-xl p-5 shadow-2xl z-30 font-mono text-xs text-slate-300"
            >
              <div className="flex gap-1.5 mb-4">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
              </div>
              <p><span className="text-pink-400">import</span> {'{'} <span className="text-indigo-300">Storefront</span> {'}'} <span className="text-pink-400">from</span> <span className="text-green-300">'@kingsweb/core'</span>;</p>
              <br />
              <p><span className="text-pink-400">export default function</span> <span className="text-blue-300">App</span>() {'{'}</p>
              <p className="pl-4"><span className="text-pink-400">return</span> (</p>
              <p className="pl-8">&lt;<span className="text-indigo-300">Storefront</span></p>
              <p className="pl-12 text-slate-400">
                theme=<span className="text-green-300 hidden dark:inline">"dark"</span><span className="text-green-300 inline dark:hidden">"light"</span>
              </p>
              <p className="pl-12 text-slate-400">device=<span className="text-yellow-300">"{deviceName}"</span></p>
              <p className="pl-12 text-slate-400">aiGen=<span className="text-blue-400">true</span></p>
              <p className="pl-8">/&gt;</p>
              <p className="pl-4">);</p>
              <p>{'}'}</p>
            </motion.div>

            {/* Mobile Storefront Preview */}
            <motion.div 
              animate={{ y: [-15, 15, -15], rotateZ: [-2, 2, -2] }}
              transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[260px] h-[480px] rounded-[2rem] border-[6px] border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 overflow-hidden shadow-2xl z-10"
            >
              <div className="w-full h-48 bg-gradient-to-br from-indigo-500 to-purple-600 dark:from-indigo-600 dark:to-purple-800" />
              <div className="p-5">
                <div className="w-16 h-16 rounded-2xl bg-white/90 dark:bg-white/10 -mt-12 mb-4 border-2 border-slate-100 dark:border-slate-900 backdrop-blur-md shadow-lg" />
                <div className="h-5 w-3/4 bg-slate-200 dark:bg-white/20 rounded mb-2" />
                <div className="h-3 w-1/2 bg-slate-100 dark:bg-white/10 rounded mb-6" />
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-16 w-full rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-transparent flex items-center p-3 gap-3">
                      <div className="h-10 w-10 rounded bg-slate-200 dark:bg-white/10" />
                      <div className="space-y-2 flex-1">
                        <div className="h-2 w-full bg-slate-200 dark:bg-white/10 rounded" />
                        <div className="h-2 w-2/3 bg-slate-200 dark:bg-white/10 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>

        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-5xl px-6 lg:px-12 pb-24 pt-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-[2.5rem] bg-white/60 dark:bg-black/40 backdrop-blur-xl border border-slate-200/50 dark:border-white/5 p-8 lg:p-12 shadow-2xl flex flex-col items-center text-center relative overflow-hidden"
        >
          {/* Ambient glow behind search */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-2xl bg-indigo-500/10 dark:bg-indigo-500/20 blur-[100px] pointer-events-none rounded-full" />
          
          <h2 className="text-3xl lg:text-4xl font-bold tracking-tight font-jakarta text-slate-900 dark:text-white mb-4 relative z-10">
            Claim your domain
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 font-sans mb-8 relative z-10">
            Premium custom domains starting at $12/yr. Every King&apos;s Web store includes a free .kings-web.com subdomain forever.
          </p>
          
          <div className="w-full max-w-3xl flex flex-col sm:flex-row gap-3 relative z-10">
            <div className="relative flex-1 group">
              <span className={`absolute inset-y-0 left-6 flex items-center font-medium font-mono transition-colors ${
                isAvailable === true ? 'text-green-600 dark:text-green-500' :
                isAvailable === false ? 'text-red-600 dark:text-red-500' :
                'text-slate-400 dark:text-slate-500'
              }`}>www.</span>
              <input 
                type="text" 
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder={userInput === "" ? placeholderText : ""}
                className={`w-full h-16 pl-16 pr-6 rounded-full bg-white dark:bg-[#0f0f23] border text-lg font-medium focus:outline-none focus:ring-2 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-inner ${
                  isAvailable === true 
                    ? "border-green-500/50 shadow-[0_0_15px_rgba(34,197,94,0.15)] focus:ring-green-500/50 group-hover:border-green-500/50 text-green-700 dark:text-green-400"
                    : isAvailable === false
                    ? "border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.15)] focus:ring-red-500/50 group-hover:border-red-500/50 text-red-700 dark:text-red-400"
                    : "border-slate-300 dark:border-white/10 focus:ring-indigo-500/50 group-hover:border-indigo-500/40 dark:group-hover:border-indigo-400/40 text-slate-900 dark:text-white"
                }`}
              />
            </div>
            <button 
              onClick={() => {
                if (isAvailable === true || isAvailable === null) {
                  router.push(`/sign-up?domain=${encodeURIComponent(userInput)}`);
                } else if (isAvailable === false) {
                  router.push(`/sign-up?domain=${encodeURIComponent(userInput)}&status=taken`);
                }
              }}
              className={`h-16 px-10 rounded-full font-bold text-lg shadow-lg transition-all whitespace-nowrap flex items-center justify-center gap-2 ${
                isAvailable === true
                  ? 'bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-500 hover:to-green-600 text-white shadow-green-500/25 hover:scale-105'
                  : isAvailable === false
                  ? 'bg-gradient-to-r from-orange-400 to-amber-500 hover:from-orange-500 hover:to-amber-600 text-white shadow-orange-500/25 hover:scale-105'
                  : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-indigo-500/25 hover:scale-105'
              }`}
            >
              {isChecking ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Checking...
                </>
              ) : isAvailable === true ? (
                'Grab your domain ✨'
              ) : isAvailable === false ? (
                'Taken! See alternatives 👀'
              ) : (
                'Find your domain'
              )}
            </button>
          </div>
        </motion.div>
      </section>

      <section id="features" className="relative z-10 mx-auto max-w-7xl px-6 lg:px-12 py-24 border-t border-slate-200/50 dark:border-white/5 bg-slate-100/30 dark:bg-white/[0.02] transition-colors duration-300">
        <div className="mb-12 text-center lg:text-left">
          <h2 className="text-3xl lg:text-4xl font-bold tracking-tight font-jakarta text-slate-900 dark:text-white mb-4">
            What will you build?
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 font-sans">
            Hover over a mode to explore templates, or scroll through our favorites.
          </p>
        </div>
        
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              id: "eCommerce",
              title: "eCommerce",
              desc: "Catalogue & cart.",
              icon: "🛍️",
              colSpan: "lg:col-span-2",
              bg: "from-indigo-50 to-purple-50 dark:from-indigo-500/10 dark:to-purple-500/10"
            },
            {
              id: "Portfolios",
              title: "Portfolios",
              desc: "Showcase work.",
              icon: "✨",
              colSpan: "lg:col-span-1",
              bg: "from-blue-50 to-cyan-50 dark:from-blue-500/10 dark:to-cyan-500/10"
            },
            {
              id: "Agencies",
              title: "Agencies",
              desc: "Bookings & menus.",
              icon: "⚡",
              colSpan: "lg:col-span-1",
              bg: "from-orange-50 to-red-50 dark:from-orange-500/10 dark:to-red-500/10"
            },
            {
              id: "AIGeneration",
              title: "AI Generation",
              desc: "Prompt-to-site.",
              icon: "🤖",
              colSpan: "lg:col-span-4",
              bg: "from-emerald-50 to-teal-50 dark:from-emerald-500/10 dark:to-teal-500/10"
            },
          ].map((item) => {
            const isActive = activeTab === item.id;
            const isDimmed = activeTab !== null && !isActive;

            return (
              <motion.div
                layout
                key={item.id}
                onMouseEnter={() => setActiveTab(item.id)}
                onMouseLeave={() => setActiveTab(null)}
                className={`group relative text-left flex flex-col justify-start overflow-hidden rounded-3xl border transition-all duration-500 bg-gradient-to-br ${item.bg} p-5 ${item.colSpan} ${
                  isActive 
                    ? "border-indigo-500 dark:border-indigo-400 ring-2 ring-indigo-500/50 bg-white/50 dark:bg-white/10 shadow-xl shadow-indigo-500/10 scale-[1.01] z-10" 
                    : "border-slate-200 dark:border-white/10 bg-white dark:bg-transparent hover:border-slate-300 dark:hover:border-white/30 z-0"
                } ${isDimmed ? "opacity-40 grayscale" : "opacity-100 grayscale-0"}`}
              >
                <motion.div layout className="flex items-center gap-4 mb-2">
                  <div className={`text-2xl transition-transform ${isActive ? "scale-110" : "group-hover:scale-110"}`}>{item.icon}</div>
                  <div>
                    <h3 className="text-xl font-bold font-jakarta text-slate-900 dark:text-white">{item.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 font-medium font-sans">{item.desc}</p>
                  </div>
                </motion.div>

                {/* Inline Gallery Expansion */}
                <AnimatePresence>
                  {isActive && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: "auto", marginTop: 24 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      className="w-full overflow-hidden"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[1, 2].map((i) => (
                          <div key={i} className="group/img relative w-full rounded-2xl overflow-hidden shadow-lg border border-slate-200/50 dark:border-white/10 aspect-video bg-slate-200 dark:bg-slate-800 cursor-pointer">
                            <img 
                              src={`/images/placeholder-${item.id.toLowerCase()}-${i}.png`}
                              alt={`${item.title} Template ${i}`}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110"
                            />
                            {/* Hover Overlay */}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedTheme({
                                    name: `Premium ${item.title}`,
                                    description: `A stunning layout designed specifically for ${item.title.toLowerCase()}, featuring modern glassmorphism, responsive typography, and an optimized user flow.`,
                                    imageSrc: `/images/placeholder-${item.id.toLowerCase()}-${i}.png`
                                  });
                                }}
                                className="bg-white text-black px-4 py-2 rounded-full font-bold text-sm shadow-xl hover:scale-105 transition-transform"
                              >
                                Use this template
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Default Infinite Marquee when nothing is selected */}
        <AnimatePresence>
          {activeTab === null && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 48 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              className="w-full overflow-hidden relative -mx-6 lg:-mx-12 px-6 lg:px-12 w-[calc(100%+3rem)] lg:w-[calc(100%+6rem)]"
            >
              {/* Fade masks for edges */}
              <div className="absolute top-0 bottom-0 left-0 w-24 bg-gradient-to-r from-slate-100 dark:from-[#0a0a1a] to-transparent z-10 pointer-events-none" />
              <div className="absolute top-0 bottom-0 right-0 w-24 bg-gradient-to-l from-slate-100 dark:from-[#0a0a1a] to-transparent z-10 pointer-events-none" />
              
              <div className="flex w-max gap-6 pb-6 overflow-visible">
                <div
                  className="flex gap-6 w-max flex-none animate-scroll-marquee hover:[animation-play-state:paused]"
                >
                  {[...Array(10)].map((_, i) => (
                    <div key={`m1-${i}`} className="group/img relative w-[350px] sm:w-[480px] flex-none rounded-3xl overflow-hidden shadow-2xl border border-slate-200/50 dark:border-white/10 aspect-video bg-slate-200 dark:bg-slate-800 cursor-pointer">
                      <img 
                        src={`/images/placeholder-${(i % 5) + 1}.png`}
                        alt={`Template Inspiration ${(i % 5) + 1}`}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTheme({
                              name: `Storefront Inspiration ${(i % 5) + 1}`,
                              description: "A highly-converting, beautifully minimalistic template ready for AI generation. Includes built-in dark mode and fully fluid layouts.",
                              imageSrc: `/images/placeholder-${(i % 5) + 1}.png`
                            });
                          }}
                          className="bg-white text-black px-4 py-2 rounded-full font-bold text-sm shadow-xl hover:scale-105 transition-transform"
                        >
                          Use this template
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <AnimatePresence>
        {selectedTheme && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-12 bg-black/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="max-w-6xl w-full max-h-[95vh] h-full lg:h-auto bg-slate-50 dark:bg-[#0a0a1a] rounded-[2rem] p-6 sm:p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 relative overflow-hidden border border-slate-200 dark:border-white/10 shadow-2xl shadow-black/50"
            >
              {/* Close Button */}
              <button 
                onClick={() => setSelectedTheme(null)}
                className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full bg-slate-200/50 dark:bg-white/10 text-slate-600 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-white/20 hover:text-slate-900 dark:hover:text-white transition-all z-20"
              >
                ✕
              </button>

              {/* Left Side: Details */}
              <div className="flex flex-col justify-center text-left pt-6 lg:pt-0">
                <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 px-4 py-1.5 mb-6 w-max shadow-inner">
                  <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-200 tracking-wide uppercase">
                    Template Preview
                  </span>
                </div>
                
                <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-jakarta text-slate-900 dark:text-white mb-2 leading-tight">
                  {selectedTheme.name}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 font-medium font-sans mb-8">
                  by <span className="text-indigo-600 dark:text-indigo-400">King&apos;s Web</span>
                </p>
                
                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-sans leading-relaxed mb-10">
                  {selectedTheme.description}
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 mt-auto lg:mt-0">
                  <button className="rounded-full bg-slate-900 dark:bg-white px-8 py-4 text-base font-bold text-white dark:text-black transition-all hover:scale-105 hover:bg-slate-800 dark:hover:bg-gray-100 shadow-xl shadow-slate-900/20 dark:shadow-white/10">
                    Get Started
                  </button>
                  <button className="rounded-full border border-slate-300 dark:border-white/20 bg-transparent px-8 py-4 text-base font-bold text-slate-900 dark:text-white transition-all hover:bg-slate-100 dark:hover:bg-white/5">
                    Preview Live
                  </button>
                </div>
              </div>

              {/* Right Side: Scrollable Mockup */}
              <div className="relative h-[40vh] lg:h-[70vh] rounded-2xl overflow-hidden border-4 border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-900 shadow-inner group flex flex-col">
                <div className="h-8 flex-none bg-slate-200 dark:bg-white/5 flex items-center px-4 gap-1.5 z-10 border-b border-slate-300 dark:border-white/10">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-400/80" />
                </div>
                <div className="flex-1 overflow-y-auto pt-4 modal-scrollbar relative bg-slate-100 dark:bg-[#0f0f23]">
                  {/* Subtle fade overlay at bottom to imply scrolling */}
                  <div className="fixed bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-slate-100 dark:from-slate-900 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-10" />
                  <img 
                    src={selectedTheme.imageSrc} 
                    alt={selectedTheme.name}
                    className="w-full h-auto object-cover min-h-full"
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="relative z-10 py-12 text-center text-sm font-medium text-slate-500 border-t border-slate-200/50 dark:border-white/5 font-sans">
        © {new Date().getFullYear()} King&apos;s Web. All rights reserved.
      </footer>
    </main>
  );
}
