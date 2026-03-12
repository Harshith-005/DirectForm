"use client";

import { useState, useEffect } from "react";
import { codeToHtml } from "shiki";

const ENDPOINT = "https://staticform-nine.vercel.app/f/YOUR_ID";

const frameworks = [
  {
    label: "HTML",
    language: "html",
    filename: "contact.html",
    code: `<form
  action="${ENDPOINT}"
  method="POST"
>
  <input type="email" name="email" required />
  <textarea name="message" required></textarea>
  <button type="submit">Send</button>
</form>`,
  },
  {
    label: "React",
    language: "jsx",
    filename: "ContactForm.jsx",
    code: `export default function ContactForm() {
  async function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    await fetch("${ENDPOINT}", {
      method: "POST",
      body: formData,
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <input type="email" name="email" required />
      <textarea name="message" required />
      <button type="submit">Send</button>
    </form>
  );
}`,
  },
  {
    label: "Vue",
    language: "vue",
    filename: "ContactForm.vue",
    code: `<template>
  <form @submit.prevent="handleSubmit">
    <input type="email" name="email" required />
    <textarea name="message" required />
    <button type="submit">Send</button>
  </form>
</template>

<script setup>
async function handleSubmit(e) {
  const formData = new FormData(e.target);
  await fetch("${ENDPOINT}", {
    method: "POST",
    body: formData,
  });
}
</script>`,
  },
  {
    label: "Svelte",
    language: "svelte",
    filename: "ContactForm.svelte",
    code: `<script>
  async function handleSubmit(e) {
    const formData = new FormData(e.target);
    await fetch("${ENDPOINT}", {
      method: "POST",
      body: formData,
    });
  }
</script>

<form on:submit|preventDefault={handleSubmit}>
  <input type="email" name="email" required />
  <textarea name="message" required />
  <button type="submit">Send</button>
</form>`,
  },
  {
    label: "Angular",
    language: "typescript",
    filename: "contact.component.ts",
    code: `import { HttpClient } from "@angular/common/http";

export class ContactComponent {
  constructor(private http: HttpClient) {}

  handleSubmit(e: Event) {
    const formData = new FormData(
      e.target as HTMLFormElement
    );
    this.http
      .post("${ENDPOINT}", formData)
      .subscribe();
  }
}`,
  },
];

export default function FrameworkTabs() {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const [highlightedCodes, setHighlightedCodes] = useState<string[]>([]);

  useEffect(() => {
    async function highlight() {
      const results = await Promise.all(
        frameworks.map((fw) =>
          codeToHtml(fw.code, {
            lang: fw.language,
            theme: "github-dark",
            transformers: [
              {
                line(node, line) {
                  // Find lines containing the endpoint URL
                  const lineText = fw.code.split("\n")[line - 1] || "";
                  if (lineText.includes(ENDPOINT)) {
                    node.properties = {
                      ...node.properties,
                      style:
                        "display:block; background:rgba(99,102,241,0.15); border-left: 2px solid #818cf8; margin: 0 -24px; padding: 2px 24px; border-radius: 0;",
                    };
                  }
                },
              },
            ],
          })
        )
      );
      setHighlightedCodes(results);
    }
    highlight();
  }, []);

  function handleCopy() {
    navigator.clipboard.writeText(frameworks[active].code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="bg-[#0d1117] rounded-lg overflow-hidden border border-white/10">

      {/* Window chrome */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
        <div className="w-3 h-3 rounded-full bg-white/20" />
        <div className="w-3 h-3 rounded-full bg-white/20" />
        <div className="w-3 h-3 rounded-full bg-white/20" />
        <span className="text-white/40 text-xs ml-2">
          {frameworks[active].filename}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-0.5 px-4 pt-2 border-b border-white/10 overflow-x-auto">
        {frameworks.map((fw, i) => (
          <button
            key={fw.label}
            onClick={() => setActive(i)}
            className={`px-4 py-2 text-xs font-medium transition-colors shrink-0 border-b-2 ${
              active === i
                ? "text-white border-indigo-400"
                : "text-white/40 hover:text-white/70 border-transparent"
            }`}
          >
            {fw.label}
          </button>
        ))}
        <button
          onClick={handleCopy}
          className="ml-auto text-xs text-white/40 hover:text-white transition-colors px-3 py-2 shrink-0"
        >
          {copied ? "✓ Copied!" : "Copy"}
        </button>
      </div>

      {/* Code */}
      <div className="overflow-x-auto p-6 text-sm">
        {highlightedCodes[active] ? (
          <>
            <div
              dangerouslySetInnerHTML={{ __html: highlightedCodes[active] }}
              className="[&>pre]:bg-transparent! [&>pre]:p-0! [&>pre]:m-0! [&>pre]:font-mono [&>pre]:text-sm [&>pre]:leading-relaxed"
            />
            {/* Endpoint callout */}
            <div className="mt-4 flex items-center gap-2 px-3 py-2 bg-indigo-500/10 border border-indigo-500/30 rounded-md">
              <span className="text-indigo-400 text-xs">↑</span>
              <span className="text-indigo-300 text-xs font-mono">
                Replace{" "}
                <span className="text-indigo-200 font-semibold">YOUR_ID</span>
                {" "}with your form ID from the dashboard
              </span>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2 text-white/30 text-xs">
            <span className="w-3 h-3 border border-white/20 border-t-white/60 rounded-full animate-spin" />
            Loading...
          </div>
        )}
      </div>
    </div>
  );
}