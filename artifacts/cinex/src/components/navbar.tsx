import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { SearchBar } from "./search-bar";
import { Download, Bookmark, Settings, Mic, Film } from "lucide-react";
import { useDownloadStore } from "@/store/downloadStore";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [location] = useLocation();
  const downloads = useDownloadStore(state => state.downloads);
  const activeDownloads = downloads.filter(d => d.status === 'downloading').length;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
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
            <Link href="/browse" className={`transition-colors hover:text-primary ${location === '/browse' ? 'text-white' : 'text-white/60'}`}>
              Browse
            </Link>
            <Link href="/browse?type=movie" className={`transition-colors hover:text-primary ${location === '/browse?type=movie' ? 'text-white' : 'text-white/60'}`}>
              Movies
            </Link>
            <Link href="/browse?type=tv" className={`transition-colors hover:text-primary ${location === '/browse?type=tv' ? 'text-white' : 'text-white/60'}`}>
              TV Shows
            </Link>
            <Link href="/izisobanuye" className={`flex items-center gap-1.5 transition-colors hover:text-primary ${location.startsWith('/izisobanuye') ? 'text-white' : 'text-white/60'}`}>
              <Mic className="w-3.5 h-3.5" />
              Izisobanuye
            </Link>
            <Link href="/agasobanuye" className={`flex items-center gap-1.5 transition-colors hover:text-primary ${location.startsWith('/agasobanuye') ? 'text-white' : 'text-white/60'}`}>
              <Film className="w-3.5 h-3.5" />
              Agasobanuye
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4 flex-1 justify-end">
          <SearchBar />
          
          <Link href="/watchlist" className="p-2 text-white/70 hover:text-white transition-colors relative">
            <Bookmark className="w-5 h-5" />
          </Link>
          
          <Link href="/downloads" className="p-2 text-white/70 hover:text-white transition-colors relative">
            <Download className="w-5 h-5" />
            {activeDownloads > 0 && (
              <span className="absolute top-1.5 right-1 w-2.5 h-2.5 bg-primary rounded-full border-2 border-background" />
            )}
          </Link>
          
          <button className="p-2 text-white/70 hover:text-white transition-colors">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}