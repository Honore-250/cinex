import { useEffect } from "react";

// These test zones are deliberately opt-in and run only on the catalogue page.
export const HILLTOPADS_PAGE_KEY = "cinex_hilltopads_page_enabled";
export const HILLTOPADS_BANNER_KEY = "cinex_hilltopads_banner_enabled";

const ZONES = [
  {
    key: HILLTOPADS_PAGE_KEY,
    src: "https://shameful-farm.com/bVXfV/s.dtGsle0rYiW/cL/KeSm/9/uFZGUnlqkbP/TEcz2XORD/U/1vMzjgEFtqNgzKYs4WNWTAUby/NaQU",
  },
  {
    key: HILLTOPADS_BANNER_KEY,
    src: "https://shameful-farm.com/byX.V-sWd/GJlw0-YuWocA/yeImi9xuFZ/UPlzkPP/TDcy2eOaDlUh0gOrTPMLtCNRzZYo4MNfTnQO5sNdwI",
  },
];

export function MultiTagZones() {
  useEffect(() => {
    const loaded: HTMLScriptElement[] = [];
    for (const zone of ZONES) {
      if (localStorage.getItem(zone.key) !== "true") continue;
      const script = document.createElement("script");
      (script as any).settings = {};
      script.src = zone.src;
      script.async = true;
      script.referrerPolicy = "no-referrer-when-downgrade";
      document.body.appendChild(script);
      loaded.push(script);
    }
    return () => {
      // Remove loader elements when leaving the catalogue. Provider-created
      // elements may have their own lifecycle and are controlled by the vendor.
      loaded.forEach(script => script.remove());
    };
  }, []);
  return null;
}
