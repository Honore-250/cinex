import { Navbar } from "./navbar";
import { MobileNav } from "./mobile-nav";
import { InstallBanner } from "./install-banner";
import { motion } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground pb-16 md:pb-0">
      <Navbar />
      <motion.main
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.3 }}
        className="flex-1 flex flex-col w-full"
      >
        {children}
      </motion.main>
      <MobileNav />
      <InstallBanner />
    </div>
  );
}
