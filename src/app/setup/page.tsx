"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

const messages = [
  "Provisioning your workspace...",
  "Securing your custom domain...",
  "Summoning AI agents...",
  "Finalizing your dashboard..."
];

export default function SetupPage() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Message cycling: 4 messages over 8 seconds = 2 seconds each
    const messageInterval = setInterval(() => {
      setIndex((prev) => (prev < messages.length - 1 ? prev + 1 : prev));
    }, 2000);

    // Progress bar logic: fills to 100% over 8 seconds smoothly
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        return prev + (100 / (8000 / 50)); // updating every 50ms
      });
    }, 50);

    // Redirect after 8 seconds
    const redirectTimeout = setTimeout(() => {
      router.push("/dashboard");
    }, 8000);

    return () => {
      clearInterval(messageInterval);
      clearInterval(progressInterval);
      clearTimeout(redirectTimeout);
    };
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-[#030014] overflow-hidden p-6 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center text-center">
        
        <div className="h-24 flex items-center justify-center mb-8">
          <AnimatePresence mode="wait">
            <motion.h1
              key={index}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="text-3xl md:text-5xl font-extrabold font-jakarta bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 leading-tight"
            >
              {messages[index]}
            </motion.h1>
          </AnimatePresence>
        </div>

        <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden shadow-inner">
          <motion.div
            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full"
            style={{ width: `${progress}%` }}
            transition={{ ease: "linear", duration: 0.1 }}
          />
        </div>
        
        <p className="mt-4 text-slate-500 dark:text-slate-400 font-medium font-sans">
          Please wait, this will just take a moment.
        </p>

      </div>
    </div>
  );
}
