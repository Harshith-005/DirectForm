"use client";

import { useState, useEffect } from "react";
import { FileText, Zap, Database } from "lucide-react";

export default function DataFlow() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((s) => (s + 1) % 4);
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center justify-center gap-3 py-8">

      {/* Your Form */}
      <div className={`flex flex-col items-center gap-2 transition-all duration-500 ${step >= 0 ? "opacity-100" : "opacity-30"}`}>
        <div className={`w-12 h-12 rounded-lg border-2 flex items-center justify-center transition-all duration-500 ${step === 0 ? "border-black bg-black text-white scale-110" : "border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]"}`}>
          <FileText className="w-5 h-5" />
        </div>
        <span className="text-xs text-[hsl(var(--muted-foreground))]">Your Form</span>
      </div>

      {/* Arrow 1 */}
      <div className="flex items-center gap-0.5 mb-5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`w-2 h-0.5 rounded-full transition-all duration-300 ${step === 1 ? "bg-black" : "bg-[hsl(var(--border))]"}`}
            style={{
              transitionDelay: step === 1 ? `${i * 100}ms` : "0ms",
              opacity: step === 1 ? 1 : 0.3,
            }}
          />
        ))}
        <div className={`w-0 h-0 border-t-4 border-b-4 border-l-4 border-transparent transition-all duration-300 ${step === 1 ? "border-l-black" : "border-l-[hsl(var(--border))]"}`} />
      </div>

      {/* StaticForm API */}
      <div className={`flex flex-col items-center gap-2 transition-all duration-500 ${step >= 1 ? "opacity-100" : "opacity-30"}`}>
        <div className={`w-12 h-12 rounded-lg border-2 flex items-center justify-center transition-all duration-500 ${step === 1 ? "border-black bg-black text-white scale-110" : "border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]"}`}>
          <Zap className="w-5 h-5" />
        </div>
        <span className="text-xs text-[hsl(var(--muted-foreground))]">StaticForm</span>
      </div>

      {/* Arrow 2 */}
      <div className="flex items-center gap-0.5 mb-5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`w-2 h-0.5 rounded-full transition-all duration-300 ${step === 2 ? "bg-black" : "bg-[hsl(var(--border))]"}`}
            style={{
              transitionDelay: step === 2 ? `${i * 100}ms` : "0ms",
              opacity: step === 2 ? 1 : 0.3,
            }}
          />
        ))}
        <div className={`w-0 h-0 border-t-4 border-b-4 border-l-4 border-transparent transition-all duration-300 ${step === 2 ? "border-l-black" : "border-l-[hsl(var(--border))]"}`} />
      </div>

      {/* Database */}
      <div className={`flex flex-col items-center gap-2 transition-all duration-500 ${step >= 2 ? "opacity-100" : "opacity-30"}`}>
        <div className={`w-12 h-12 rounded-lg border-2 flex items-center justify-center transition-all duration-500 ${step === 2 ? "border-black bg-black text-white scale-110" : "border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]"}`}>
          <Database className="w-5 h-5" />
        </div>
        <span className="text-xs text-[hsl(var(--muted-foreground))]">Stored</span>
      </div>

      {/* Status badge */}
      <div className="ml-4 mb-5">
        <div className={`text-xs font-mono px-2 py-1 rounded transition-all duration-300 ${
          step === 3
            ? "bg-green-50 text-green-600 border border-green-200"
            : "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] border border-transparent"
        }`}>
          {step === 3 ? "200 OK ✓" : "POST /f/id"}
        </div>
      </div>
    </div>
  );
}