"use client";

import { useEffect, useState } from "react";

const lines = [
  [{ text: "<!-- Add this to your site -->", color: "#ffffff60" }],
  [{ text: "<form ", color: "#7dd3fc" }, { text: "action", color: "#86efac" }, { text: "=", color: "#fff" }, { text: '"https://staticform.io/f/YOUR_ID"', color: "#fca5a5" }],
  [{ text: "  method", color: "#86efac" }, { text: "=", color: "#fff" }, { text: '"POST"', color: "#fca5a5" }, { text: ">", color: "#7dd3fc" }],
  [{ text: "  <input ", color: "#7dd3fc" }, { text: "type", color: "#86efac" }, { text: "=", color: "#fff" }, { text: '"hidden" ', color: "#fca5a5" }, { text: "name", color: "#86efac" }, { text: "=", color: "#fff" }, { text: '"_next" ', color: "#fca5a5" }, { text: "value", color: "#86efac" }, { text: "=", color: "#fff" }, { text: '"https://yoursite.com/thanks" ', color: "#fca5a5" }, { text: "/>", color: "#7dd3fc" }],
  [{ text: "  <input ", color: "#7dd3fc" }, { text: "name", color: "#86efac" }, { text: "=", color: "#fff" }, { text: '"email" ', color: "#fca5a5" }, { text: "/>", color: "#7dd3fc" }],
  [{ text: "  <textarea ", color: "#7dd3fc" }, { text: "name", color: "#86efac" }, { text: "=", color: "#fff" }, { text: '"message"', color: "#fca5a5" }, { text: "></textarea>", color: "#7dd3fc" }],
  [{ text: "  <button>", color: "#7dd3fc" }, { text: "Send", color: "#fff" }, { text: "</button>", color: "#7dd3fc" }],
  [{ text: "</form>", color: "#7dd3fc" }],
];

export default function TypingCode() {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    let current = 0;

    const interval = setInterval(() => {
      current += 1;
      setVisibleCount(current);
      if (current >= lines.length) {
        clearInterval(interval);
      }
    }, 250);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[#0a0a0a] rounded-lg overflow-hidden">
      {/* Window chrome */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
        <div className="w-3 h-3 rounded-full bg-white/20" />
        <div className="w-3 h-3 rounded-full bg-white/20" />
        <div className="w-3 h-3 rounded-full bg-white/20" />
        <span className="text-white/40 text-xs ml-2">contact.html</span>

        {/* Pulse dot */}
        <div className="ml-auto flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
          </span>
          <span className="text-green-400 text-xs">endpoint live</span>
        </div>
      </div>

      {/* Code lines */}
      <div className="p-6 font-mono text-sm space-y-1.5 min-h-55">
        {lines.map((line, i) => (
          <div
            key={i}
            style={{
              opacity: i < visibleCount ? 1 : 0,
              transform: i < visibleCount ? "translateY(0)" : "translateY(6px)",
              transition: "opacity 0.3s ease, transform 0.3s ease",
            }}
          >
            {line.map((token, j) => (
              <span key={j} style={{ color: token.color }}>
                {token.text}
              </span>
            ))}
          </div>
        ))}

        {/* Blinking cursor */}
        {visibleCount < lines.length && (
          <span
            style={{
              display: "inline-block",
              width: "8px",
              height: "16px",
              backgroundColor: "rgba(255,255,255,0.7)",
              verticalAlign: "middle",
              animation: "blink 1s step-end infinite",
            }}
          />
        )}
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}