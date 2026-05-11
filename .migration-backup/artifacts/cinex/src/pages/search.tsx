import { useState, useEffect } from "react";
import { Layout } from "@/components/layout";
import { Input } from "@/components/ui/input";
import { Search, Loader2 } from "lucide-react";
import { useSearchContent, getSearchContentQueryKey } from "@workspace/api-client-react";
import { useDebounce } from "@/hooks/use-debounce";
import { Link, useLocation } from "wouter";

export default function SearchPage() {
  const [location, setLocation] = useLocation();
  const initialQuery = new URLSearchParams(window.location.search).get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    const qs = params.toString();
    setLocation(`/search${qs ? `?${qs}` : ""}`, { replace: true });
  }, [query, setLocation]);

  const { data, isLoading } = useSearchContent(
    { q: debouncedQuery },
    {
      query: {
        enabled: debouncedQuery.length > 1,
        queryKey: getSearchContentQueryKey({ q: debouncedQuery }),
      },
    }
  );

  return (
    <Layout>
      <div className="container mx-auto px-4 py-24 min-h-[100dvh]">
        <div className="relative mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, tv shows, people..."
            className="w-full pl-10 h-12 bg-card border-white/10 text-base rounded-xl focus-visible:ring-primary"
          />
        </div>

        {debouncedQuery.length > 1 && (
          <div>
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
            ) : data?.results?.length ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {data.results.map((item) => (
                  <Link key={item.id} href={`/${item.media_type || "movie"}/${item.id}`}>
                    <div className="group cursor-pointer">
                      <div className="aspect-[2/3] rounded-lg overflow-hidden bg-muted mb-2 relative">
                        {item.poster_path ? (
                          <img
                            src={`https://image.tmdb.org/t/p/w342${item.poster_path}`}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground bg-card">
                            No Image
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="bg-primary rounded-full p-2">
                            <Search className="w-4 h-4 text-white" />
                          </div>
                        </div>
                      </div>
                      <h3 className="text-sm font-medium line-clamp-1 group-hover:text-primary transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-muted-foreground capitalize mt-0.5">
                        {item.media_type === "tv" ? "TV Show" : "Movie"} {item.release_date ? `• ${item.release_date.split("-")[0]}` : ""}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 text-muted-foreground">
                <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p className="text-lg">No results for "{debouncedQuery}"</p>
              </div>
            )}
          </div>
        )}

        {!debouncedQuery && (
          <div className="text-center py-20 text-muted-foreground opacity-50">
            <Search className="w-12 h-12 mx-auto mb-4" />
            <p>Type to search movies and TV shows</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
