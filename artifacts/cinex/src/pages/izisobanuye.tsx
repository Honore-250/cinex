import { Link } from "wouter";
import { useGetInterpreters } from "@workspace/api-client-react";
import { Mic, Film, Clock, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const GENRE_COLORS: Record<string, string> = {
  Horror: "bg-red-900/60 text-red-200",
  Action: "bg-orange-900/60 text-orange-200",
  Thriller: "bg-yellow-900/60 text-yellow-200",
  Drama: "bg-blue-900/60 text-blue-200",
  Fantasy: "bg-purple-900/60 text-purple-200",
  Romance: "bg-pink-900/60 text-pink-200",
  Adventure: "bg-green-900/60 text-green-200",
  Comedy: "bg-teal-900/60 text-teal-200",
  "Sci-Fi": "bg-cyan-900/60 text-cyan-200",
};

function InterpreterCard({
  slug,
  name,
  genres,
  filmCount,
  description,
  knownFor,
  activeSince,
}: {
  slug: string;
  name: string;
  genres: string[];
  filmCount: number;
  description: string;
  knownFor: string[];
  activeSince: string;
}) {
  return (
    <Link href={`/izisobanuye/${slug}`}>
      <div className="group relative bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-red-600/60 transition-all duration-300 hover:shadow-lg hover:shadow-red-900/20 cursor-pointer">
        <div className="absolute inset-0 bg-gradient-to-br from-red-950/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-700 to-red-900 flex items-center justify-center flex-shrink-0 shadow-md">
                <Mic className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg leading-tight group-hover:text-red-400 transition-colors">
                  {name}
                </h3>
                <div className="flex items-center gap-1 text-zinc-500 text-xs mt-0.5">
                  <Clock className="w-3 h-3" />
                  <span>Since {activeSince}</span>
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-red-500 transition-colors flex-shrink-0 mt-1" />
          </div>

          <p className="text-zinc-400 text-sm leading-relaxed mb-4 line-clamp-2">
            {description}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {genres.map((g) => (
              <span
                key={g}
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${GENRE_COLORS[g] ?? "bg-zinc-800 text-zinc-300"}`}
              >
                {g}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
            <div className="flex items-center gap-1.5 text-zinc-400 text-sm">
              <Film className="w-4 h-4 text-red-500" />
              <span>
                <span className="text-white font-semibold">{filmCount}+</span>{" "}
                films
              </span>
            </div>
            {knownFor.length > 0 && (
              <span className="text-xs text-zinc-500 truncate max-w-[55%] text-right">
                {knownFor[0]}
                {knownFor.length > 1 ? ` +${knownFor.length - 1}` : ""}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton className="w-12 h-12 rounded-full bg-zinc-800" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-28 bg-zinc-800" />
          <Skeleton className="h-3 w-16 bg-zinc-800" />
        </div>
      </div>
      <Skeleton className="h-3 w-full bg-zinc-800" />
      <Skeleton className="h-3 w-4/5 bg-zinc-800" />
      <div className="flex gap-2">
        <Skeleton className="h-5 w-16 rounded-full bg-zinc-800" />
        <Skeleton className="h-5 w-14 rounded-full bg-zinc-800" />
      </div>
    </div>
  );
}

export default function IzisobanuyePage() {
  const { data: interpreters, isLoading, isError } = useGetInterpreters();

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-red-700 flex items-center justify-center">
              <Mic className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white">Izisobanuye</h1>
          </div>
          <p className="text-zinc-400 max-w-xl">
            Menya inzobere z'ibisobanuro bya filime za Agasobanuye. Buri
            musisobanuzi afite ijwi rye n'ubuhanga bwe bwihariye.
          </p>
          <p className="text-zinc-500 text-sm mt-1">
            Meet the voices behind Rwandan Agasobanuye cinema.
          </p>
        </div>

        {isError && (
          <div className="text-center py-16 text-zinc-500">
            <Mic className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>Could not load interpreters. Please try again.</p>
          </div>
        )}

        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {interpreters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {interpreters.map((interp) => (
              <InterpreterCard key={interp.slug} {...interp} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
