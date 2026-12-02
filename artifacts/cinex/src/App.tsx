import { useEffect, useState } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import Detail from "@/pages/detail";
import Watch from "@/pages/watch";
import Watchlist from "@/pages/watchlist";
import Downloads from "@/pages/downloads";
import ShareRecipient from "@/pages/share";
import SearchPage from "@/pages/search";
import Admin from "@/pages/admin";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/admin" component={Admin} />
      <Route path="/" component={Home} />
      <Route path="/search" component={SearchPage} />
      <Route path="/watchlist" component={Watchlist} />
      <Route path="/downloads" component={Downloads} />
      <Route path="/s/:token" component={ShareRecipient} />
      <Route path="/watch/:mediaType/:id" component={Watch} />
      <Route path="/:type/:id" component={Detail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowIntro(false), 2900);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
        {showIntro && (
          <div className="scholr-intro" role="presentation" aria-label="Scholr">
            <div className="scholr-intro-glow" />
            <div className="scholr-intro-lockup">
              <span className="scholr-intro-s">S</span>
              <span className="scholr-intro-rest">cholr.</span>
            </div>
            <div className="scholr-intro-tagline">A STORY IS WAITING</div>
          </div>
        )}
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
