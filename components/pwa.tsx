"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

let deferredPrompt: InstallPromptEvent | null = null;
const listeners = new Set<(available: boolean) => void>();

function announce(available: boolean): void {
  listeners.forEach((fn) => fn(available));
}

/**
 * Mounted once in the root layout: registers the service worker (production only,
 * so it can never interfere with dev reloads) and catches the browser's install prompt.
 */
export function PwaInit() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      const register = () => {
        navigator.serviceWorker.register("/sw.js").catch(() => {
          // The app still works without the service worker.
        });
      };
      if (document.readyState === "complete") register();
      else window.addEventListener("load", register, { once: true });
    }

    const onPrompt = (event: Event) => {
      event.preventDefault();
      deferredPrompt = event as InstallPromptEvent;
      announce(true);
    };
    const onInstalled = () => {
      deferredPrompt = null;
      announce(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  return null;
}

/** Shows an "Install app" button only when the browser offers an install prompt (Android Chrome and desktop Chrome/Edge). */
export function InstallAppButton({ className = "" }: { className?: string }) {
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    setCanInstall(Boolean(deferredPrompt));
    const fn = (available: boolean) => setCanInstall(available);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);

  if (!canInstall) return null;

  const install = async () => {
    const event = deferredPrompt;
    if (!event) return;
    deferredPrompt = null;
    announce(false);
    try {
      await event.prompt();
      await event.userChoice;
    } catch {
      // The user dismissed the prompt.
    }
  };

  return (
    <button type="button" onClick={install} className={`btn-soft w-full justify-center text-sm ${className}`}>
      <Download size={15} /> Install app
    </button>
  );
}
