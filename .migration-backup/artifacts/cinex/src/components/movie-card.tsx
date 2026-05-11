import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Play } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

interface MovieCardProps {
  id: number;
  title: string;
  posterPath: string | null;
  voteAverage: number;
  year?: string;
  mediaType?: "movie" | "tv";
}

export function MovieCard({ id, title, posterPath, voteAverage, year, mediaType = "movie" }: MovieCardProps) {
  const imageUrl = posterPath ? `https://image.tmdb.org/t/p/w500${posterPath}` : null;
  
  return (
    <Link href={`/${mediaType}/${id}`}>
      <motion.div
        whileHover={{ scale: 1.04 }}
        className="group relative cursor-pointer block rounded-lg overflow-hidden h-full flex flex-col"
      >
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg bg-muted">
          {imageUrl ? (
            <img 
              src={imageUrl} 
              alt={title} 
              className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-card text-muted-foreground p-4 text-center">
              No Image Available
            </div>
          )}
          
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="bg-primary text-primary-foreground rounded-full p-3 transform translate-y-4 group-hover:translate-y-0 transition-transform">
              <Play className="w-6 h-6 fill-current" />
            </div>
          </div>
          
          <div className="absolute top-2 right-2">
            <Badge variant="secondary" className="bg-black/70 text-white backdrop-blur-sm border-none flex items-center gap-1 font-medium">
              <Star className="w-3 h-3 fill-chart-3 text-chart-3" />
              {voteAverage ? voteAverage.toFixed(1) : "NR"}
            </Badge>
          </div>
        </div>
        
        <div className="mt-2 flex-grow">
          <h3 className="font-semibold text-sm line-clamp-1 group-hover:text-primary transition-colors">{title}</h3>
          {year && (
            <p className="text-xs text-muted-foreground mt-0.5">{year}</p>
          )}
        </div>
      </motion.div>
    </Link>
  );
}