import { useState } from "react";
import { Layout } from "@/components/layout";
import { Input } from "@/components/ui/input";
import { Search, Loader2 } from "lucide-react";
import { useSearchContent, getSearchContentQueryKey } from "@workspace/api-client-react";
import { useDebounce } from "@/hooks/use-debounce";
import { Link } from "wouter";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);

  const { data, isLoading } = useSearchContent(
    { q: debouncedQuery },
    {
      query: {
        enabled: debouncedQuery.length > 2,
        queryKey: getSearchContentQueryKey({ q: debouncedQuery }),
      }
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

        {debouncedQuery.length > 2 && (
          <div>
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
            ) : data?.results?.length ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {data.results.map((item) => (
                  <Link key={item.id} href={`/${item.media_type || 'movie'}/${item.id}`}>
                    <div className="group cursor-pointer">
                      <div className="aspect-[2/3] rounded-lg overflow-hidden bg-muted mb-2 relative">
                        {item.poster_path ? (
                          <img
                            src={`https://image.tmdb.org/t/p/w342${item.poster_path}`}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                            No Img
                          </div>
                        )}
                      </div>
                      <h3 className="text-sm font-medium line-clamp-1 group-hover:text-primary transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-muted-foreground capitalize">
                        {item.media_type} • {item.release_date?.split('-')[0] || ''}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 text-muted-foreground">
                No results found for "{debouncedQuery}"
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}