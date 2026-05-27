"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function FeedbackForm() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      setIsLoggedIn(!!data.session);
      setUserEmail(data.session?.user?.email || "");
      setIsLoadingAuth(false);
    });
  }, []);

  if (isLoadingAuth) {
    return (
      <div className="relative z-10 space-y-4">
        <div className="flex items-center justify-center py-12">
          <span className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <form action="https://directform.vercel.app/f/e0079366-f50f-4adc-86d0-fb186d07fe4e" method="POST" className="relative z-10 space-y-4">
      <input type="hidden" name="_next" value="https://directform.vercel.app/thanks" />
      <input type="hidden" name="_subject" value="New Feedback from DirectForm Landing Page" />
      
      <div className="space-y-1.5 text-left">
        <label htmlFor="name" className="text-sm font-medium text-black dark:text-zinc-300">Name</label>
        <input 
          type="text" 
          id="name"
          name="name" 
          required 
          placeholder="John Doe"
          className="w-full px-4 py-2.5 rounded-lg border border-black/10 dark:border-white/10 bg-white/50 dark:bg-black/50 text-black dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
        />
      </div>

      <div className="space-y-1.5 text-left">
        <label htmlFor="email" className="text-sm font-medium text-black dark:text-zinc-300 flex items-center justify-between">
          Email
          {isLoggedIn && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-black/5 dark:bg-white/10 text-zinc-500">Auto-filled</span>
          )}
        </label>
        {isLoggedIn ? (
          <>
            <input 
              type="email" 
              id="email"
              name="email" 
              required 
              readOnly
              value={userEmail}
              className="w-full px-4 py-2.5 rounded-lg border border-transparent bg-black/5 dark:bg-white/5 text-zinc-500 dark:text-zinc-400 text-sm cursor-not-allowed focus:outline-none transition-all"
            />
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
              Using your account email
            </p>
          </>
        ) : (
          <input 
            type="email" 
            id="email"
            name="email" 
            required 
            placeholder="john@example.com"
            className="w-full px-4 py-2.5 rounded-lg border border-black/10 dark:border-white/10 bg-white/50 dark:bg-black/50 text-black dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
        )}
      </div>

      <div className="space-y-1.5 text-left">
        <label htmlFor="message" className="text-sm font-medium text-black dark:text-zinc-300">Message</label>
        <textarea 
          id="message"
          name="message" 
          required 
          rows={4}
          placeholder="I've noticed that..."
          className="w-full px-4 py-2.5 rounded-lg border border-black/10 dark:border-white/10 bg-white/50 dark:bg-black/50 text-black dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
        ></textarea>
      </div>

      <button 
        type="submit"
        className="w-full bg-black text-white dark:bg-white dark:text-black font-semibold py-2.5 rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-200 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 mt-2"
      >
        Send Message
      </button>
    </form>
  );
}
