import { Link } from "wouter";
import { Film } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-white">
      <Film className="w-16 h-16 text-primary mb-6 opacity-80" />
      <h1 className="font-['Bebas_Neue'] text-7xl tracking-wider text-primary mb-2">404</h1>
      <p className="text-xl text-white/70 mb-8">This page doesn't exist</p>
      <Link href="/">
        <button className="bg-primary hover:bg-primary/90 text-white font-semibold px-6 py-3 rounded-lg transition-colors">
          Back to Home
        </button>
      </Link>
    </div>
  );
}
