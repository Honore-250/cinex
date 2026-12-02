import { useEffect } from "react";

// MultiTag zones are deliberately opt-in. Enable only one during testing because
// HilltopAds MultiTag formats may include popup behaviour controlled by the provider.
const ZONES = [
  {
    key: "banner",
    enabled: import.meta.env.VITE_CINEX_ENABLE_HILLTOPADS_BANNER === "true",
    src: "https://shameful-farm.com/bWXJVfs/d.Gml/0PYQWncI/ieDma9Qu/Z_UElpkIPrT/cL2hOlDAUM0FO/TPMZtmNgz_Y_4LNUT/Qy5WNswV",
  },
  {
    key: "in-page",
    enabled: import.meta.env.VITE_CINEX_ENABLE_HILLTOPADS_INPAGE === "true",
    src: "https://shameful-farm.com/bKXuVAspd.Gdlf0hY/Wzck/PeCmo9/uiZ/UElrkRPyTzcL2cOHDaU/1AMWjkEqtcNszvY/4-NcTOU/yZNVQ_",
  },
] as const;

export function HilltopAdsCatalogueZones() {
  useEffect(() => {
    const activeZones = ZONES.filter(zone => zone.enabled);
    if (activeZones.length === 0) return;

    const scripts: HTMLScriptElement[] = [];
    for (const zone of activeZones) {
      const script = document.createElement("script");
      script.async = true;
      script.dataset.cinexHilltopZone = zone.key;
      script.src = zone.src;
      script.referrerPolicy = "no-referrer-when-downgrade";
      document.body.appendChild(script);
      scripts.push(script);
    }

    return () => {
      // Remove loader elements when leaving the catalogue. Provider-created
      // ad UI may have its own lifecycle, so these zones remain disabled by default.
      scripts.forEach(script => script.remove());
    };
  }, []);

  return null;
}
