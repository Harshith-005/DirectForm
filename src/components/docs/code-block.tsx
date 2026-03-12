"use client";

import { useEffect, useState } from "react";
import { codeToHtml } from "shiki";

const ENDPOINT = "https://staticform-nine.vercel.app/f/YOUR_ID";

interface CodeBlockProps {
  code: string;
  language: string;
  filename: string;
}

export default function DocsCodeBlock({ code, language, filename }: CodeBlockProps) {
  const [html, setHtml] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    codeToHtml(code, {
      lang: language,
      theme: "github-dark",
      transformers: [
        {
          line(node, line) {
            const lineText = code.split("\n")[line - 1] || "";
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
    }).then(setHtml);
  }, [code, language]);

  function handleCopy() {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="bg-[#0d1117] rounded-lg overflow-hidden border border-white/10">
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
        <span className="text-white/40 text-xs">{filename}</span>
        <button
          onClick={handleCopy}
          className="text-xs text-white/40 hover:text-white transition-colors"
        >
          {copied ? "✓ Copied!" : "Copy"}
        </button>
      </div>
      <div className="p-5 overflow-x-auto text-xs leading-relaxed">
        {html ? (
          <div
            dangerouslySetInnerHTML={{ __html: html }}
            className="[&>pre]:bg-transparent! [&>pre]:p-0! [&>pre]:m-0! [&>pre]:font-mono [&>pre]:text-sm [&>pre]:leading-relaxed"
          />
        ) : (
          <pre className="font-mono text-white/80">{code}</pre>
        )}
      </div>
    </div>
  );
}
