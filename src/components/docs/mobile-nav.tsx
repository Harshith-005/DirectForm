"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";

const sections = [
  {
    title: "Getting Started",
    links: [
      { label: "Introduction", href: "#introduction" },
      { label: "Quick Start", href: "#quick-start" },
      { label: "How It Works", href: "#how-it-works" },
    ],
  },
  {
    title: "Integration",
    links: [
      { label: "HTML", href: "#html" },
      { label: "React", href: "#react" },
      { label: "Vue", href: "#vue" },
      { label: "Svelte", href: "#svelte" },
      { label: "Angular", href: "#angular" },
    ],
  },
  {
    title: "Features",
    links: [
      { label: "Reserved Fields", href: "#reserved-fields" },
      { label: "Email Notifications", href: "#email-notifications" },
      { label: "Auto-Reply", href: "#auto-reply" },
      { label: "Spam Protection", href: "#spam-protection" },
      { label: "Rate Limiting", href: "#rate-limiting" },
      { label: "CSV Export", href: "#csv-export" },
    ],
  },
  {
    title: "API Reference",
    links: [
      { label: "Submit Endpoint", href: "#submit-endpoint" },
      { label: "Response Codes", href: "#response-codes" },
    ],
  },
];

export default function MobileDocsNav() {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden fixed top-14 left-0 right-0 z-40 bg-white border-b border-[hsl(var(--border))]">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 sm:px-6 py-3 text-sm font-medium text-black"
      >
        <span>Navigation</span>
        {open ? (
          <X className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />
        ) : (
          <Menu className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />
        )}
      </button>

      {open && (
        <div className="px-4 sm:px-6 pb-4 max-h-[60vh] overflow-y-auto space-y-4">
          {sections.map((section) => (
            <div key={section.title}>
              <p className="text-xs font-semibold text-black uppercase tracking-widest mb-1.5">
                {section.title}
              </p>
              <ul className="space-y-1">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="block text-sm text-[hsl(var(--muted-foreground))] hover:text-black transition-colors py-0.5"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
