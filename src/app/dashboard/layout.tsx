"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { BottomNav } from "@/components/bottom-nav";
import { AppHeader } from "@/components/app-header";
import { useUser, useFirestore } from "@/firebase";
import { Users } from "lucide-react";
import { IncomingCallOverlay } from "@/components/incoming-call-overlay";
import { PersistentSignalProvider } from "@/lib/persistent-signal";
import { GlobalSignalPlayer } from "@/components/global-signal-player";
import { useResponsive } from "@/hooks/use-responsive";
import { cn } from "@/lib/utils";
import { setUserOnline } from "@/lib/presence";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null) => email && ADMIN_EMAILS.includes(email.toLowerCase());

/**
 * Institutional Dashboard Layout
 * Synchronizes presence and layout states across the grid.
 * Upgraded with High-Fidelity Page Transitions.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { isMobile, isTablet, isHydrated } = useResponsive();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
    
    if (user && firestore) {
      // INITIAL SIGNAL ACTIVATION
      setUserOnline(firestore, user.uid);
      
      // AUTO-VERIFY OFFICIAL ACCOUNTS
      if (checkIsAdmin(user.email)) {
        updateDoc(doc(firestore, "profiles", user.uid), {
          isVerified: true,
          updatedAt: serverTimestamp()
        }).catch(() => {});
      }

      // AUTOMATIC SIGNAL HEARTBEAT
      const heartbeat = setInterval(() => setUserOnline(firestore, user.uid), 60000);
      
      // VISIBILITY SYNC: Instant activation on re-entry
      const handleVisibilityChange = () => {
        if (document.visibilityState === 'visible') {
          setUserOnline(firestore, user.uid);
        }
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);
      
      return () => {
        clearInterval(heartbeat);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }
  }, [user, isUserLoading, router, firestore]);

  if (isUserLoading || !isHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020617]">
        <div className="flex flex-col items-center gap-4">
          <div className="bg-primary p-4 rounded-3xl animate-pulse shadow-2xl signal-pulse">
            <Users className="h-10 w-10 text-white" />
          </div>
          <span className="text-primary font-black uppercase tracking-[0.5em] text-[10px]">Syncing Grid...</span>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <PersistentSignalProvider>
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-slate-100 justify-center overflow-x-hidden bg-gradient-to-br from-slate-200 via-white to-slate-100 md:p-6 lg:p-10">
          <DashboardSidebar />

          <SidebarInset className={cn(
            "flex flex-col w-full bg-white md:rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] relative overflow-hidden border border-slate-200/60 h-screen md:h-[92vh] md:my-auto transition-all duration-700 ring-1 ring-slate-900/5 mx-auto",
            isMobile ? "max-w-full" : isTablet ? "max-w-3xl" : "max-w-7xl"
          )}>
            <IncomingCallOverlay />
            
            <AppHeader />

            <main className="flex-1 overflow-y-auto bg-white pb-32 scrollbar-hide">
              <AnimatePresence mode="wait">
                <motion.div 
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="p-8 md:p-12 max-w-full"
                >
                  {children}
                </motion.div>
              </AnimatePresence>
            </main>

            <GlobalSignalPlayer />

            {(isMobile || isTablet) && (
              <div className="sticky bottom-0 left-0 right-0 z-50 shrink-0 bg-white shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
                <BottomNav />
              </div>
            )}
          </SidebarInset>
        </div>
      </SidebarProvider>
    </PersistentSignalProvider>
  );
}
