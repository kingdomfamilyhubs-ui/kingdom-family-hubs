
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { BottomNav } from "@/components/bottom-nav";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { Users, ChevronLeft, ShieldCheck } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { doc } from "firebase/firestore";
import { NotificationsPopover } from "@/components/notifications-popover";
import { Button } from "@/components/ui/button";
import { IncomingCallOverlay } from "@/components/incoming-call-overlay";
import { useResponsive } from "@/hooks/use-responsive";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { isMobile, isTablet, isHydrated } = useResponsive();

  const profileRef = useMemoFirebase(() =>
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !isHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#062411]">
        <div className="flex flex-col items-center gap-4">
          <div className="bg-primary p-4 rounded-3xl animate-pulse shadow-2xl">
            <Users className="h-10 w-10 text-white" />
          </div>
          <span className="text-primary font-black uppercase tracking-[0.5em] text-[10px]">Syncing Intel...</span>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen";
  const profilePhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-100 justify-center overflow-x-hidden bg-gradient-to-br from-slate-200 via-white to-slate-100 md:p-4 lg:p-6">
        <DashboardSidebar />

        <SidebarInset className={cn(
          "flex flex-col w-full bg-white md:rounded-[2.5rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] relative overflow-hidden border border-slate-200/60 h-screen md:h-[94vh] md:my-auto transition-all duration-500 ring-1 ring-slate-900/5 mx-auto",
          isMobile ? "max-w-full" : isTablet ? "max-w-3xl" : "max-w-6xl"
        )}>
          <IncomingCallOverlay />
          
          <header className="flex h-20 items-center justify-between px-6 bg-white/90 backdrop-blur-xl sticky top-0 z-40 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <SidebarTrigger className="h-10 w-10 rounded-xl hover:bg-slate-50 transition-colors" />
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-xl text-slate-400 hover:text-primary transition-all"
                  onClick={() => router.back()}
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
              </div>
              
              <div className="hidden md:flex flex-col border-l border-slate-100 pl-4 ml-2">
                <h1 className="text-xl font-headline font-black italic tracking-tighter text-slate-900 leading-none">Family Hubs</h1>
                <p className="text-[9px] font-bold text-primary uppercase tracking-[0.3em] mt-1">Connect. Grow. Lead. Together.</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <NotificationsPopover />
              
              <div 
                className="flex items-center gap-3 pl-4 border-l border-slate-100 cursor-pointer group"
                onClick={() => router.push('/dashboard/profile')}
              >
                <div className="flex flex-col items-end text-right hidden sm:flex">
                  <span className="text-sm font-black uppercase italic text-slate-900 group-hover:text-primary transition-colors leading-none">{displayName.split(' ')[0]}</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Online</span>
                  </div>
                </div>
                <div className="relative">
                  <Avatar className="h-10 w-10 ring-2 ring-white shadow-sm shrink-0 group-hover:ring-primary/20 transition-all">
                    <AvatarImage src={profilePhoto} className="object-cover" />
                    <AvatarFallback className="bg-primary text-white font-black text-[9px]">{displayName[0]?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-emerald-500 rounded-full border-2 border-white sm:hidden" />
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto bg-white pb-24 scrollbar-hide">
            <div className="p-5 max-w-full animate-fade-in">
              {children}
            </div>
          </main>

          {(isMobile || isTablet) && (
            <div className="sticky bottom-0 left-0 right-0 z-50 shrink-0 bg-white">
              <BottomNav />
            </div>
          )}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
