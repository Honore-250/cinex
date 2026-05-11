import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import Browse from "@/pages/browse";
import Detail from "@/pages/detail";
import Watch from "@/pages/watch";
import Watchlist from "@/pages/watchlist";
import Downloads from "@/pages/downloads";
import ShareRecipient from "@/pages/share";
import SearchPage from "@/pages/search";
import IzisobanuyePage from "@/pages/izisobanuye";
import IzisobanuyeProfilePage from "@/pages/izisobanuye-profile";
import AgasobanuyePage from "@/pages/agasobanuye";
import AgasobanuyeWatchPage from "@/pages/agasobanuye-watch";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/browse" component={Browse} />
      <Route path="/search" component={SearchPage} />
      <Route path="/watchlist" component={Watchlist} />
      <Route path="/downloads" component={Downloads} />
      <Route path="/izisobanuye" component={IzisobanuyePage} />
      <Route path="/izisobanuye/:slug" component={IzisobanuyeProfilePage} />
      <Route path="/agasobanuye" component={AgasobanuyePage} />
      <Route path="/agasobanuye/:slug" component={AgasobanuyeWatchPage} />
      <Route path="/s/:token" component={ShareRecipient} />
      <Route path="/watch/:mediaType/:id" component={Watch} />
      <Route path="/:type/:id" component={Detail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;