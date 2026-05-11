import { useState, useEffect, useRef } from "react";
import { Search, X, Loader2 } from "lucide-react";
import { useSearchContent, getSearchContentQueryKey } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import { motion, AnimatePresence } from "framer-motion";

export function SearchBar() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);
  const [, setLocation] = useLocation();
  const searchRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useSearchContent(
    { q: debouncedQuery },
    {
      query: {
        enabled: debouncedQuery.length > 2,
        queryKey: getSearchContentQueryKey({ q: debouncedQuery }),
      }
    }
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={searchRef} className="relative z-50 flex items-center justify-end w-full max-w-sm">
      <AnimatePresence>
        {isOpen ? (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "100%", opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="relative flex items-center w-full"
          >
            <Search className="absolute left-3 w-4 h-4 text-muted-foreground" />
            <Input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Titles, people, genres..."
              className="w-full pl-10 pr-10 bg-card/50 border-white/10 text-sm h-9 rounded-full focus-visible:ring-primary/50"
            />
            <button
              onClick={() => {
                setIsOpen(false);
                setQuery("");
              }}
              className="absolute right-3 text-muted-foreground hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            
            {debouncedQuery.length > 2 && (
              <div className="absolute top-full right-0 mt-2 w-full sm:w-[320px] bg-card border border-white/10 rounded-lg shadow-xl overflow-hidden">
                {isLoading ? (
                  <div className="p-4 flex items-center justify-center text-muted-foreground">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                ) : data?.results?.length ? (
                  <div className="max-h-[300px] overflow-y-auto p-2 flex flex-col gap-1">
                    {data.results.slice(0, 5).map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          setLocation(`/${item.media_type || 'movie'}/${item.id}`);
                          setIsOpen(false);
                          setQuery("");
                        }}
                        className="flex items-center gap-3 p-2 rounded-md hover:bg-white/5 transition-colors text-left"
                      >
                        {item.poster_path ? (
                          <img
                            src={`https://image.tmdb.org/t/p/w92${item.poster_path}`}
                            alt={item.title}
                            className="w-10 h-14 object-cover rounded bg-muted"
                          />
                        ) : (
                          <div className="w-10 h-14 bg-muted rounded flex items-center justify-center">
                            <span className="text-[10px] text-muted-foreground">No img</span>
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-medium line-clamp-1">{item.title}</div>
                          <div className="text-xs text-muted-foreground capitalize">{item.media_type} • {item.release_date?.split('-')[0] || ''}</div>
                        </div>
                      </button>
                    ))}
                    <button
                      onClick={() => {
                        setLocation(`/search?q=${encodeURIComponent(debouncedQuery)}`);
                        setIsOpen(false);
                        setQuery("");
                      }}
                      className="p-2 text-xs text-center text-primary hover:text-primary/80 font-medium mt-1 border-t border-white/5"
                    >
                      See all results
                    </button>
                  </div>
                ) : (
                  <div className="p-4 text-center text-sm text-muted-foreground">
                    No results found for "{debouncedQuery}"
                  </div>
                )}
              </div>
            )}
          </motion.div>
        ) : (
          <button
            onClick={() => setIsOpen(true)}
            className="p-2 text-white/70 hover:text-white transition-colors"
          >
            <Search className="w-5 h-5" />
          </button>
        )}
      </AnimatePresence>
    </div>
  );
}