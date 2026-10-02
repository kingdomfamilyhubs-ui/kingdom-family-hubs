
"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { BottomNav } from "@/components/bottom-nav";
import { AppHeader } from "@/components/app-header";
import { useUser, useFirestore } from "@/firebase";
import { Users, ShieldCheck } from "lucide-react";
import { IncomingCallOverlay } from "@/components/incoming-call-overlay";
import { PersistentSignalProvider } from "@/lib/persistent-signal";
import { GlobalSignalPlayer } from "@/components/global-signal-player";
import { useResponsive } from "@/hooks/use-responsive";
import { cn } from "@/lib/utils";
import { setUserOnline } from "@/lib/presence";
import { doc, updateDoc, serverTimestamp, getDoc, setDoc } from "firebase/firestore";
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
 * Portrait of Kingdom Governance and Order.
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
  const { isMobile, isTablet, isHydrated } = useResponsive();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
    
    if (user && firestore) {
      // IDENTITY AUTO-SYNCHRONIZATION PROTOCOL
      // Ensures every authenticated user has a corresponding Firestore dossier.
      const uRef = doc(firestore, "users", user.uid);
      getDoc(uRef).then((snap) => {
        if (!snap.exists()) {
          console.log("[IDENTITY] Profile signal missing. Initializing default dossier...");
          setDoc(uRef, {
            uid: user.uid,
            displayName: user.displayName || "Kingdom Member",
            username: `user_${user.uid.substring(0, 5)}`,
            email: user.email || "",
            profilePhotoUrl: user.photoURL || "",
            coverPhotoUrl: "",
            followersCount: 0,
            followingCount: 0,
            postsCount: 0,
            isVerified: checkIsAdmin(user.email),
            isOnline: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            privacy: {
              profileVisibility: "PUBLIC",
              postsVisibility: "PUBLIC"
            }
          }, { merge: true });
        }
      });

      setUserOnline(firestore, user.uid);
      
      if (checkIsAdmin(user.email)) {
        updateDoc(doc(firestore, "profiles", user.uid), {
          isVerified: true,
          updatedAt: serverTimestamp()
        }).catch(() => {});
      }

      const heartbeat = setInterval(() => setUserOnline(firestore, user.uid), 60000);
      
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
      <div className="min-h-screen flex items-center justify-center bg-[#020617] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(250,204,21,0.05)_0%,transparent_70%)] animate-pulse" />
        <div className="flex flex-col items-center gap-6 relative z-10">
          <div className="bg-primary p-6 rounded-[2.5rem] shadow-[0_0_50px_rgba(250,204,21,0.2)] border border-accent/20 relative group">
            <div className="absolute inset-0 bg-accent/20 rounded-[2.5rem] animate-ping opacity-20" />
            <Users className="h-12 w-12 text-white relative z-10" />
          </div>
          <div className="space-y-2 text-center">
            <span className="text-primary font-black uppercase tracking-[0.6em] text-[10px] block">Synchronizing Grid</span>
            <div className="h-0.5 w-32 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                className="h-full bg-accent"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <PersistentSignalProvider>
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-[#f8fafc] justify-center overflow-x-hidden md:p-6 lg:p-8 relative">
          <div className="fixed inset-0 pointer-events-none z-0">
             <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[120px] aura-glow" />
             <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px] aura-glow" />
          </div>

          <DashboardSidebar />

          <SidebarInset className={cn(
            "flex flex-col w-full bg-white md:rounded-[3.5rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] relative overflow-hidden border border-slate-200/50 h-screen md:h-[94vh] md:my-auto transition-all duration-1000 ease-in-out mx-auto z-10",
            isMobile ? "max-w-full" : isTablet ? "max-w-3xl" : "max-w-[1400px]"
          )}>
            <IncomingCallOverlay />
            
            <AppHeader />

            <main className="flex-1 overflow-y-auto bg-white/50 backdrop-blur-sm pb-32 scrollbar-hide">
              <AnimatePresence mode="wait">
                <motion.div 
                  key={pathname}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="p-6 md:p-12 lg:p-16 max-w-full"
                >
                  {children}
                </motion.div>
              </AnimatePresence>
            </main>

            <GlobalSignalPlayer />

            {(isMobile || isTablet) && (
              <div className="sticky bottom-0 left-0 right-0 z-50 shrink-0 bg-white/80 backdrop-blur-xl border-t border-slate-100">
                <BottomNav />
              </div>
            )}
          </SidebarInset>
        </div>
      </SidebarProvider>
    </PersistentSignalProvider>
  );
}
