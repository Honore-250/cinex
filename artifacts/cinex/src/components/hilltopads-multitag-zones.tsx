import { useEffect } from "react";

// The provider dashboard is the sole control plane for these ad zones.
// Enable, pause, or archive each zone in HilltopAds; CINEX only loads the tags.
const ZONE_SCRIPTS = [
  "https://shameful-farm.com/bVXfV/s.dtGsle0rYiW/cL/KeSm/9/uFZGUnlqkbP/TEcz2XORD/U/1vMzjgEFtqNgzKYs4WNWTAUby/NaQU",
  "https://shameful-farm.com/byX.V-sWd/GJlw0-YuWocA/yeImi9xuFZ/UPlzkPP/TDcy2eOaDlUh0gOrTPMLtCNRzZYo4MNfTnQO5sNdwI",
];

export function MultiTagZones() {
  useEffect(() => {
    const scripts = ZONE_SCRIPTS.map(src => {
      const script = document.createElement("script");
      (script as any).settings = {};
      script.src = src;
      script.async = true;
      script.referrerPolicy = "no-referrer-when-downgrade";
      document.body.appendChild(script);
      return script;
    });
    return () => scripts.forEach(script => script.remove());
  }, []);
  return null;
}
