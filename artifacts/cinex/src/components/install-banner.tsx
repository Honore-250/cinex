import { useState, useEffect } from "react";
import { X, Smartphone, Share, Plus, ArrowDownToLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

type DeviceType = "android-chrome" | "ios-safari" | "ios-other" | "desktop" | "unknown";

function detectDevice(): DeviceType {
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
  const isAndroid = /Android/.test(ua);
  const isChrome = /Chrome/.test(ua) && !/Chromium/.test(ua);
  const isSafari = /Safari/.test(ua) && !/Chrome/.test(ua);

  if (isIOS && isSafari) return "ios-safari";
  if (isIOS) return "ios-other";
  if (isAndroid && isChrome) return "android-chrome";
  return "desktop";
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as any).standalone === true ||
    localStorage.getItem("scholr_installed") === "true"
  );
}

function isDismissed() {
  const ts = localStorage.getItem("scholr_banner_dismissed");
  if (!ts) return false;
  return Date.now() - Number(ts) < 7 * 24 * 60 * 60 * 1000;
}

function IOSModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] bg-black/70 flex items-end justify-center p-4">
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        className="bg-zinc-900 border border-white/10 rounded-2xl p-6 w-full max-w-sm"
      >
        <h3 className="text-white font-bold text-xl mb-4 font-['Bebas_Neue'] tracking-wide">
          Add Scholr to Home Screen
        </h3>
        <div className="space-y-4">
          {[
            { icon: Share, label: "Tap the Share icon", sub: "At the bottom of Safari (or top on iPad)" },
            { icon: Plus, label: 'Select "Add to Home Screen"', sub: "Scroll down in the share sheet" },
            { icon: Smartphone, label: "Tap Add", sub: "Scholr will appear on your home screen" },
          ].map(({ icon: Icon, label, sub }, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-primary text-sm font-bold">{i + 1}</span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">{label}</p>
                <p className="text-white/50 text-xs mt-0.5">{sub}</p>
              </div>
            </div>
          ))}
        </div>
        <Button onClick={onClose} className="w-full mt-6 bg-primary hover:bg-primary/90 rounded-full">
          Got it
        </Button>
      </motion.div>
    </div>
  );
}

export function InstallBanner() {
  const [device, setDevice] = useState<DeviceType>("unknown");
  const [show, setShow] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    if (isStandalone() || isDismissed()) return;

    const detected = detectDevice();
    setDevice(detected);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", onPrompt as any);

    const timer = setTimeout(() => setShow(true), 3000);

    if (isStandalone()) {
      localStorage.setItem("scholr_installed", "true");
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt as any);
      clearTimeout(timer);
    };
  }, []);

  const dismiss = () => {
    setShow(false);
    localStorage.setItem("scholr_banner_dismissed", String(Date.now()));
  };

  const handleInstall = async () => {
    if (device === "ios-safari") {
      setShowIOSModal(true);
      return;
    }
    if (device === "ios-other") {
      const url = window.location.href;
      prompt("Open this URL in Safari to install Scholr:", url);
      return;
    }
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const result = await deferredPrompt.userChoice;
      if (result.outcome === "accepted") {
        localStorage.setItem("scholr_installed", "true");
        setShow(false);
      }
      setDeferredPrompt(null);
    }
  };

  const config: Record<DeviceType, { headline: string; cta: string; sub: string }> = {
    "android-chrome": { headline: "Get the Scholr app", cta: "Install App", sub: "Play offline · Save data · No browser needed" },
    "ios-safari":     { headline: "Add Scholr to Home Screen", cta: "How to Install", sub: "Tap Share → Add to Home Screen in Safari" },
    "ios-other":      { headline: "Install Scholr", cta: "Open in Safari", sub: "Open in Safari to install Scholr on your device" },
    "desktop":        { headline: "Install Scholr for offline access", cta: "Install", sub: "Download movies and watch without internet" },
    "unknown":        { headline: "Install Scholr", cta: "Install App", sub: "Stream and download Kinyarwanda movies" },
  };

  const info = config[device];

  if (device === "unknown") return null;

  return (
    <>
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:max-w-sm z-50"
          >
            <div className="bg-zinc-900 border border-white/10 rounded-2xl p-4 shadow-2xl shadow-black/50 backdrop-blur-sm">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-transparent flex items-center justify-center shrink-0">
                  <span className="text-rose-600 font-black text-4xl leading-none">S</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-sm leading-tight">{info.headline}</p>
                  <p className="text-white/50 text-xs mt-0.5 leading-tight">{info.sub}</p>
                  <Button
                    size="sm"
                    onClick={handleInstall}
                    className="mt-2.5 bg-primary hover:bg-primary/90 text-white rounded-full h-8 px-4 text-xs font-semibold"
                  >
                    <ArrowDownToLine className="w-3.5 h-3.5 mr-1.5" />
                    {info.cta}
                  </Button>
                </div>
                <button onClick={dismiss} className="text-white/30 hover:text-white/70 transition-colors p-1 shrink-0">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showIOSModal && <IOSModal onClose={() => { setShowIOSModal(false); dismiss(); }} />}
      </AnimatePresence>
    </>
  );
}
