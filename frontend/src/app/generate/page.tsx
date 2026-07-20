"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useGeneratorStore } from "@/store/generatorStore";
import { useAuthStore } from "@/store/authStore";
import { StepProgress } from "@/components/ui/Progress";
import { Step1FigmaUrl }       from "@/components/generator/Step1FigmaUrl";
import { Step2TechStack }      from "@/components/generator/Step2TechStack";
import { Step3AdvancedOptions } from "@/components/generator/Step3AdvancedOptions";
import { Step4Generate }       from "@/components/generator/Step4Generate";

const STEPS = ["Figma URL", "Tech Stack", "Components", "Generate"];

const variants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 40 : -40,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit:  (dir: number) => ({
    x: dir > 0 ? -40 : 40,
    opacity: 0,
  }),
};

export default function GeneratePage() {
  const router = useRouter();
  const { token, _hydrated } = useAuthStore();
  const { form } = useGeneratorStore();
  const { step } = form;

  useEffect(() => {
    if (_hydrated && !token) router.replace("/login");
  }, [_hydrated, token, router]);

  return (
    <div className="min-h-screen bg-[#0a0a0e] flex flex-col">
      {/* Top bar */}
      <header className="h-14 border-b border-white/[0.04] flex items-center justify-between px-6 shrink-0">
        <Link href="/" className="flex items-center gap-2 font-bold text-white text-sm">
          <div className="w-6 h-6 rounded bg-brand-600 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          Figma2Code AI
        </Link>
        <Link href="/dashboard" className="text-sm text-slate-500 hover:text-white transition-colors">
          ← Back to dashboard
        </Link>
      </header>

      {/* Main */}
      <main className="flex-1 flex flex-col items-center px-4 py-10">
        {/* Step indicator */}
        <div className="w-full max-w-2xl mb-10">
          <StepProgress steps={STEPS} current={step - 1} />
        </div>

        {/* Animated step content */}
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait" custom={step}>
            <motion.div
              key={step}
              custom={step}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
            >
              {step === 1 && <Step1FigmaUrl />}
              {step === 2 && <Step2TechStack />}
              {step === 3 && <Step3AdvancedOptions />}
              {step === 4 && <Step4Generate />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
