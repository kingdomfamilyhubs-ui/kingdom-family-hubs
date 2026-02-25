"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { BottomNav } from "@/components/bottom-nav";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { Loader2, Users, Bell, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { doc } from "firebase/firestore";
import { NotificationsPopover } from "@/components/notifications-popover";
import { Button } from "@/components/ui/button";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "users", user.uid, "profile", "UserProfile") : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b0e14]">
        <div className="flex flex-col items-center gap-4">
          <div className="bg-primary p-4 rounded-3xl animate-pulse shadow-2xl shadow-primary/40">
            <Users className="h-10 w-10 text-white" />
          </div>
          <span className="text-primary font-black uppercase tracking-[0.5em] text-[10px]">Syncing Intel...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const displayName = profile?.username || user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";
  const profilePhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-[#f8fafc]">
        <DashboardSidebar />
        <SidebarInset className="flex flex-col">
          <header className="flex h-20 items-center justify-between px-4 md:px-8 bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)]">
            <div className="flex items-center gap-2 md:gap-6">
              <SidebarTrigger className="md:hidden" />
              
              <div className="hidden md:flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-10 w-10 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-primary transition-all"
                  onClick={() => router.back()}
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-10 w-10 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-primary transition-all"
                  onClick={() => router.forward()}
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>

              <div className="hidden md:flex items-center gap-3 px-4 py-2 rounded-2xl bg-slate-50 border border-slate-100 group transition-all focus-within:ring-2 focus-within:ring-primary/10 focus-within:bg-white focus-within:border-primary/20">
                <Search className="h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                <input 
                  type="text" 
                  placeholder="Global Search..." 
                  className="bg-transparent border-none outline-none text-sm font-medium w-64 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 md:gap-6">
              <NotificationsPopover />
              
              <div className="h-8 w-px bg-slate-100 mx-1 md:mx-2" />

              <div 
                className="flex items-center gap-2 md:gap-4 pl-2 md:pl-4 pr-1 py-1 rounded-3xl bg-slate-50 border border-slate-100 cursor-pointer hover:border-primary/20 transition-all group"
                onClick={() => router.push('/dashboard/profile')}
              >
                <div className="hidden sm:flex flex-col items-end leading-none">
                  <span className="text-xs font-black uppercase tracking-tight text-slate-900">{displayName}</span>
                  <span className="text-[9px] font-black tracking-widest text-primary uppercase mt-1">{profile?.roleId || (user.email === "kingdomfamilyhubs@gmail.com" ? "High Command" : "Sector Lead")}</span>
                </div>
                <Avatar className="h-9 w-9 md:h-11 md:w-11 ring-2 md:ring-4 ring-white shadow-md transition-transform group-hover:scale-95">
                  <AvatarImage src={profilePhoto} />
                  <AvatarFallback className="bg-primary text-white font-black">{displayName[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
              </div>
            </div>
          </header>
          
          <main className="flex-1 overflow-y-auto bg-gradient-to-br from-[#f8fafc] to-white pb-24 md:pb-12">
            <div className="p-4 md:p-8">
              {children}
            </div>
          </main>
          <BottomNav />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}