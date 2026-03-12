"use client";

import { useState } from "react";

const frameworks = [
  {
    label: "HTML",
    language: "html",
    code: `<form
  action="https://staticform-nine.vercel.app/f/YOUR_ID"
  method="POST"
>
  <input
    type="email"
    name="email"
    placeholder="Your email"
    required
  />
  <textarea
    name="message"
    placeholder="Your message"
    required
  ></textarea>
  <button type="submit">Send</button>
</form>`,
  },
  {
    label: "React",
    language: "jsx",
    code: `export default function ContactForm() {
  async function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    await fetch(
      "https://staticform-nine.vercel.app/f/YOUR_ID",
      { method: "POST", body: formData }
    );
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
  await fetch(
    "https://staticform-nine.vercel.app/f/YOUR_ID",
    { method: "POST", body: formData }
  );
}
</script>`,
  },
  {
    label: "Svelte",
    language: "svelte",
    code: `<script>
  async function handleSubmit(e) {
    const formData = new FormData(e.target);
    await fetch(
      "https://staticform-nine.vercel.app/f/YOUR_ID",
      { method: "POST", body: formData }
    );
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
    language: "ts",
    code: `import { HttpClient } from "@angular/common/http";

export class ContactComponent {
  constructor(private http: HttpClient) {}

  handleSubmit(e: Event) {
    const formData = new FormData(
      e.target as HTMLFormElement
    );
    this.http.post(
      "https://staticform-nine.vercel.app/f/YOUR_ID",
      formData
    ).subscribe();
  }
}`,
  },
];

// Simple syntax highlighting
function highlight(code: string, language: string) {
  let result = code
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  if (language === "html" || language === "vue" || language === "svelte") {
    result = result
      .replace(/(&lt;\/?[\w-]+)/g, '<span style="color:#7dd3fc">$1</span>')
      .replace(/([\w-]+=)/g, '<span style="color:#86efac">$1</span>')
      .replace(/(&gt;)/g, '<span style="color:#7dd3fc">$1</span>')
      .replace(/(".*?")/g, '<span style="color:#fca5a5">$1</span>');
  }

  if (["jsx", "ts", "vue", "svelte"].includes(language)) {
    result = result
      .replace(
        /\b(async|function|await|return|export|default|import|from|const|let|type|class|constructor|private)\b/g,
        '<span style="color:#c084fc">$1</span>'
      )
      .replace(
        /(".*?"|'.*?'|`.*?`)/g,
        '<span style="color:#fca5a5">$1</span>'
      )
      .replace(
        /\b(handleSubmit|formData|subscribe)\b/g,
        '<span style="color:#7dd3fc">$1</span>'
      );
  }

  return result;
}

export default function FrameworkTabs() {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(frameworks[active].code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="bg-[#0a0a0a] rounded-lg overflow-hidden">
      {/* Tabs */}
      <div className="flex items-center gap-1 px-4 pt-3 border-b border-white/10 overflow-x-auto">
        {frameworks.map((fw, i) => (
          <button
            key={fw.label}
            onClick={() => setActive(i)}
            className={`px-3 py-2 text-xs font-medium rounded-t-md transition-colors shrink-0 ${
              active === i
                ? "bg-white/10 text-white"
                : "text-white/40 hover:text-white/70"
            }`}
          >
            {fw.label}
          </button>
        ))}

        {/* Copy button */}
        <button
          onClick={handleCopy}
          className="ml-auto text-xs text-white/40 hover:text-white transition-colors px-3 py-2 shrink-0"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      {/* Code */}
      <div className="p-6 overflow-x-auto">
        <pre
          className="font-mono text-sm leading-relaxed"
          dangerouslySetInnerHTML={{
            __html: highlight(
              frameworks[active].code,
              frameworks[active].language
            ),
          }}
        />
      </div>
    </div>
  );
}