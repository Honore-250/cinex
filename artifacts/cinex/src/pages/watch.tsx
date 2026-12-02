import { useParams, useLocation } from "wouter";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Watch() {
  const { mediaType, id } = useParams();
  const [, setLocation] = useLocation();
  const [controlsVisible, setControlsVisible] = useState(true);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/ad-events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "movie-start" }) }).catch(() => {});
  }, [mediaType, id]);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    
    const handleMouseMove = () => {
      setControlsVisible(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => setControlsVisible(false), 3000);
    };

    window.addEventListener("mousemove", handleMouseMove);
    timeout = setTimeout(() => setControlsVisible(false), 3000);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      clearTimeout(timeout);
    };
  }, []);

  if (!mediaType || !id) {
    return <div>Invalid URL</div>;
  }

  return (
    <div className="fixed inset-0 bg-black z-50 overflow-hidden flex flex-col">
      {!iframeLoaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background z-20">
          <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
          <p className="text-white/60 font-medium">Connecting to secure stream...</p>
        </div>
      )}
      
      <AnimatePresence>
        {controlsVisible && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-0 left-0 right-0 p-6 z-30 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between pointer-events-none"
          >
            <button
              onClick={() => setLocation(`/${mediaType}/${id}`)}
              className="flex items-center justify-center w-12 h-12 rounded-full bg-black/40 hover:bg-black/80 text-white backdrop-blur-md transition-colors pointer-events-auto border border-white/10"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="font-['Bebas_Neue'] text-2xl tracking-wider text-primary drop-shadow-md">
              CINEX
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <iframe
        src={`https://vidsrc.me/embed/${mediaType}/${id}`}
        className="w-full h-full border-0 absolute inset-0 z-10"
        allowFullScreen
        onLoad={() => setIframeLoaded(true)}
      />
    </div>
  );
}