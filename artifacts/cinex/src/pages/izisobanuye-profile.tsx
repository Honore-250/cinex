import { useRoute, Link } from "wouter";
import { useGetInterpreterProfile } from "@workspace/api-client-react";
import {
  Mic,
  Film,
  Clock,
  ArrowLeft,
  ExternalLink,
  ChevronRight,
  Tv,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

const GENRE_COLORS: Record<string, string> = {
  Horror: "bg-red-900/60 text-red-200 border-red-800",
  Action: "bg-orange-900/60 text-orange-200 border-orange-800",
  Thriller: "bg-yellow-900/60 text-yellow-200 border-yellow-800",
  Drama: "bg-blue-900/60 text-blue-200 border-blue-800",
  Fantasy: "bg-purple-900/60 text-purple-200 border-purple-800",
  Romance: "bg-pink-900/60 text-pink-200 border-pink-800",
  Adventure: "bg-green-900/60 text-green-200 border-green-800",
  Comedy: "bg-teal-900/60 text-teal-200 border-teal-800",
  "Sci-Fi": "bg-cyan-900/60 text-cyan-200 border-cyan-800",
};

function toTitleCase(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function IzisobanuyeProfilePage() {
  const [, params] = useRoute("/izisobanuye/:slug");
  const slug = params?.slug ?? "";

  const {
    data: profile,
    isLoading,
    isError,
  } = useGetInterpreterProfile(slug, {
    query: { enabled: Boolean(slug) },
  });

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/izisobanuye">
          <button className="flex items-center gap-2 text-zinc-400 hover:text-white mb-8 transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span className="text-sm">Izisobanuye</span>
          </button>
        </Link>

        {isError && (
          <div className="text-center py-20 text-zinc-500">
            <Mic className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="text-lg">Interpreter not found</p>
            <Link href="/izisobanuye">
              <button className="mt-4 text-red-500 hover:text-red-400 text-sm underline">
                Back to all interpreters
              </button>
            </Link>
          </div>
        )}

        {isLoading && (
          <div>
            <div className="flex items-start gap-6 mb-8">
              <Skeleton className="w-24 h-24 rounded-2xl bg-zinc-800 flex-shrink-0" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-8 w-48 bg-zinc-800" />
                <Skeleton className="h-4 w-24 bg-zinc-800" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-20 rounded-full bg-zinc-800" />
                  <Skeleton className="h-6 w-16 rounded-full bg-zinc-800" />
                </div>
              </div>
            </div>
            <Skeleton className="h-4 w-full bg-zinc-800 mb-2" />
            <Skeleton className="h-4 w-4/5 bg-zinc-800 mb-8" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 bg-zinc-800 rounded-lg" />
              ))}
            </div>
          </div>
        )}

        {profile && (
          <>
            <div className="flex flex-col sm:flex-row items-start gap-6 mb-8">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-red-700 to-red-950 flex items-center justify-center flex-shrink-0 shadow-xl">
                <Mic className="w-10 h-10 text-white" />
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <h1 className="text-3xl font-bold">{profile.name}</h1>
                  <div className="flex items-center gap-1.5 text-zinc-500 text-sm">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Active since {profile.activeSince}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-3 text-zinc-400">
                  <Film className="w-4 h-4 text-red-500" />
                  <span>
                    <span className="text-white font-semibold">
                      {profile.filmCount}+
                    </span>{" "}
                    films interpreted
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {profile.genres.map((g) => (
                    <span
                      key={g}
                      className={`text-xs px-3 py-1 rounded-full font-medium border ${GENRE_COLORS[g] ?? "bg-zinc-800 text-zinc-300 border-zinc-700"}`}
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 mb-8">
              <h2 className="text-sm uppercase tracking-wider text-zinc-500 mb-2">
                About
              </h2>
              <p className="text-zinc-300 leading-relaxed">{profile.description}</p>
            </div>

            {profile.knownFor && profile.knownFor.length > 0 && (
              <div className="mb-8">
                <h2 className="text-sm uppercase tracking-wider text-zinc-500 mb-3">
                  Known For
                </h2>
                <div className="flex flex-wrap gap-2">
                  {profile.knownFor.map((title) => (
                    <span
                      key={title}
                      className="bg-zinc-800 text-zinc-200 text-sm px-3 py-1.5 rounded-lg"
                    >
                      {title}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {profile.films && profile.films.length > 0 && (
              <div>
                <h2 className="text-sm uppercase tracking-wider text-zinc-500 mb-4">
                  Films on Agasobanuyenow.com
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {profile.films.map((film) => (
                    <a
                      key={film.slug}
                      href={film.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-4 bg-zinc-900 border border-zinc-800 rounded-xl p-4 hover:border-red-600/50 hover:bg-zinc-900/80 transition-all"
                    >
                      <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center flex-shrink-0">
                        {film.type === "series" ? (
                          <Tv className="w-5 h-5 text-zinc-400" />
                        ) : (
                          <Film className="w-5 h-5 text-zinc-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate group-hover:text-red-400 transition-colors">
                          {film.title}
                        </p>
                        <p className="text-zinc-500 text-xs capitalize">
                          {film.type}
                        </p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-red-500 transition-colors flex-shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {(!profile.films || profile.films.length === 0) && (
              <div className="text-center py-10 text-zinc-600">
                <Film className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No films listed yet</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
