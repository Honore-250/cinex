import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { SearchBar } from "./search-bar";
import { Download, Bookmark, Settings, Wifi, WifiOff, X } from "lucide-react";
import { useDownloadStore } from "@/store/downloadStore";
import { useSettingsStore } from "@/store/settingsStore";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [location] = useLocation();
  const downloads = useDownloadStore(state => state.downloads);
  const activeDownloads = downloads.filter(d => d.status === 'downloading').length;
  const { dataSaver, toggleDataSaver } = useSettingsStore();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 hidden md:block ${
          scrolled ? "bg-background/80 backdrop-blur-md border-b border-white/5" : "bg-gradient-to-b from-black/80 to-transparent"
        }`}
      >
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/">
              <div className="font-['Bebas_Neue'] text-3xl tracking-wider text-primary cursor-pointer">
                CINEX
              </div>
            </Link>
            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
              <Link href="/" className={`transition-colors hover:text-primary ${location === '/' ? 'text-white' : 'text-white/60'}`}>
                Home
              </Link>
              <Link href="/agasobanuye" className={`transition-colors hover:text-primary ${location.startsWith('/agasobanuye') || location.startsWith('/browse') ? 'text-white' : 'text-white/60'}`}>
                Agasobanuye
              </Link>
              <Link href="/izisobanuye" className={`transition-colors hover:text-primary ${location.startsWith('/izisobanuye') ? 'text-white' : 'text-white/60'}`}>
                Izisobanuye
              </Link>
              <Link href="/watchlist" className={`transition-colors hover:text-primary ${location.startsWith('/watchlist') ? 'text-white' : 'text-white/60'}`}>
                Watchlist
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4 flex-1 justify-end">
            <SearchBar />

            {dataSaver && (
              <div className="flex items-center gap-1 bg-green-500/20 border border-green-500/30 text-green-400 text-xs px-2 py-1 rounded-full font-semibold">
                <WifiOff className="w-3 h-3" />
                Data Saver
              </div>
            )}

            <Link href="/watchlist" className="p-2 text-white/70 hover:text-white transition-colors relative">
              <Bookmark className="w-5 h-5" />
            </Link>

            <Link href="/downloads" className="p-2 text-white/70 hover:text-white transition-colors relative">
              <Download className="w-5 h-5" />
              {activeDownloads > 0 && (
                <span className="absolute top-1.5 right-1 w-2.5 h-2.5 bg-primary rounded-full border-2 border-background" />
              )}
            </Link>

            <button
              onClick={() => setShowSettings(true)}
              className="p-2 text-white/70 hover:text-white transition-colors"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowSettings(false)}>
          <div
            className="bg-zinc-900 border border-white/10 rounded-2xl p-6 w-80 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-bold text-lg">Settings</h2>
              <button onClick={() => setShowSettings(false)} className="text-white/40 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-3">
                  {dataSaver ? <WifiOff className="w-4 h-4 text-green-400" /> : <Wifi className="w-4 h-4 text-white/60" />}
                  <div>
                    <p className="text-white text-sm font-medium">Data Saver</p>
                    <p className="text-white/40 text-xs">Stream at 360p, reduce data usage</p>
                  </div>
                </div>
                <button
                  onClick={toggleDataSaver}
                  className={`relative w-11 h-6 rounded-full transition-colors ${dataSaver ? 'bg-green-500' : 'bg-white/20'}`}
                >
                  <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${dataSaver ? 'left-5.5 translate-x-full' : 'left-0.5'}`} />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <p className="text-white text-sm font-medium mb-1">App Version</p>
                <p className="text-white/40 text-xs">CINEX v2.0 — Rwanda Edition</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
