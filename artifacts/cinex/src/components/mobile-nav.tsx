import { Link, useLocation } from "wouter";
import { Home, Search, Download, Film, Mic } from "lucide-react";
import { useDownloadStore } from "@/store/downloadStore";

export function MobileNav() {
  const [location] = useLocation();
  const downloads = useDownloadStore(state => state.downloads);
  const activeDownloads = downloads.filter(d => d.status === 'downloading').length;

  const navItems = [
    { href: "/",              icon: Home,     label: "Home" },
    { href: "/search",        icon: Search,   label: "Search" },
    { href: "/agasobanuye",   icon: Film,     label: "Agasobanuye" },
    { href: "/izisobanuye",   icon: Mic,      label: "Izisobanuye" },
    { href: "/downloads",     icon: Download, label: "Downloads", badge: activeDownloads },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background/90 backdrop-blur-md border-t border-white/5 z-50 pb-safe">
      <div className="flex items-center justify-around px-1 h-16">
        {navItems.map((item) => {
          const isActive =
            location === item.href ||
            (item.href === "/agasobanuye" && (location.startsWith("/browse") || location.startsWith("/agasobanuye"))) ||
            (item.href !== "/" && item.href !== "/agasobanuye" && location.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link key={item.href} href={item.href}>
              <div className={`flex flex-col items-center justify-center w-16 h-full gap-1 cursor-pointer transition-colors ${
                isActive ? "text-primary" : "text-white/50 hover:text-white/80"
              }`}>
                <div className="relative">
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                  {item.badge ? (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-primary rounded-full border border-background" />
                  ) : null}
                </div>
                <span className="text-[9px] font-medium leading-none">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
