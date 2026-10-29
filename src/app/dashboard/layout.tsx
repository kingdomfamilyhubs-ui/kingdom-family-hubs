"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { BottomNav } from "@/components/bottom-nav";
import { AppHeader } from "@/components/app-header";
import { useUser, useFirestore, errorEmitter, FirestorePermissionError } from "@/firebase";
import { Loader2 } from "lucide-react";
import { IncomingCallOverlay } from "@/components/incoming-call-overlay";
import { PersistentSignalProvider } from "@/lib/persistent-signal";
import { GlobalSignalPlayer } from "@/components/global-signal-player";
import { ThemeSynchronizer } from "@/components/ThemeSynchronizer";
import { useResponsive } from "@/hooks/use-responsive";
import { PerspectiveProvider } from "@/context/PerspectiveContext";
import { cn } from "@/lib/utils";
import { setUserOnline } from "@/lib/presence";
import { doc, getDoc, serverTimestamp } from "firebase/firestore";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { motion, AnimatePresence } from "framer-motion";

/**
 * SOVEREIGN DASHBOARD ARCHITECTURE
 * Re-engineered with Fluid Motion Protocol and hardened Firestore synchronization.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const pathname = usePathname();
  const { isMobile, isTablet, isDesktop, isHydrated } = useResponsive();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
    
    if (user && firestore) {
      const uRef = doc(firestore, "users", user.uid);
      
      getDoc(uRef)
        .then((snap) => {
          if (!snap.exists()) {
            setDocumentNonBlocking(uRef, {
              uid: user.uid,
              displayName: user.displayName || "Kingdom Member",
              email: user.email || "",
              isOnline: true,
              accountType: "VISITOR",
              createdAt: serverTimestamp()
            }, { merge: true });
          }
        })
        .catch(async () => {
          const permissionError = new FirestorePermissionError({
            path: uRef.path,
            operation: 'get',
          });
          errorEmitter.emit('permission-error', permissionError);
        });

      setUserOnline(firestore, user.uid);
    }
  }, [user, isUserLoading, router, firestore]);

  if (isUserLoading || !isHydrated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#020617] gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
        <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500">Syncing Grid...</span>
      </div>
    );
  }

  if (!user) return null;

  return (
    <PersistentSignalProvider>
      <PerspectiveProvider>
        <SidebarProvider>
          <div className={cn(
            "flex min-h-screen w-full bg-[#0a0a0c] justify-center overflow-x-hidden md:p-6 lg:p-8 relative",
            (isDesktop || isTablet) && "grid-mode"
          )}>
            <ThemeSynchronizer />
            <DashboardSidebar />

            <SidebarInset className={cn(
              "flex flex-col w-full bg-[#0a0a0c] md:rounded-[3.5rem] shadow-2xl relative overflow-hidden border border-white/5 h-screen md:h-[94vh] md:my-auto transition-all duration-1000 ease-in-out mx-auto z-10",
              isMobile ? "max-w-full" : isTablet ? "max-w-3xl" : "max-w-[1400px]"
            )}>
              <IncomingCallOverlay />
              <AppHeader />

              <main className="flex-1 overflow-y-auto bg-transparent pb-32 scrollbar-hide">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={pathname}
                    initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -10, filter: "blur(5px)" }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="p-6 md:p-12 lg:p-16 max-w-full"
                  >
                    {children}
                  </motion.div>
                </AnimatePresence>
              </main>

              <GlobalSignalPlayer />

              {(isMobile || isTablet) && (
                <div className="sticky bottom-0 left-0 right-0 z-50 shrink-0 bg-[#0a0a0c]/80 backdrop-blur-xl border-t border-white/5">
                  <BottomNav />
                </div>
              )}
            </SidebarInset>
          </div>
        </SidebarProvider>
      </PerspectiveProvider>
    </PersistentSignalProvider>
  );
}
