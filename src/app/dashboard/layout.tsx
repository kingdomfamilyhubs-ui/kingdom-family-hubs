"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { BottomNav } from "@/components/bottom-nav";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { Users, ChevronLeft } from "lucide-react";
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
      {/* HIGH-FIDELITY CENTERED VIEWPORT (PORTRAIT LOCK) */}
      <div className="flex min-h-screen w-full bg-slate-100 justify-center overflow-x-hidden bg-gradient-to-br from-slate-200 via-white to-slate-100 md:p-4 lg:p-6">
        <DashboardSidebar />

        <SidebarInset className="flex flex-col w-full max-w-[480px] bg-white md:rounded-[2.5rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] relative overflow-hidden border border-slate-200/60 h-screen md:h-[94vh] md:my-auto transition-all duration-500 ring-1 ring-slate-900/5 mx-auto">
          <header className="flex h-20 items-center justify-between px-6 bg-white/90 backdrop-blur-xl sticky top-0 z-40 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="h-10 w-10 rounded-xl hover:bg-slate-50 transition-colors" />
              <div className="flex items-center gap-1 ml-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-xl text-slate-400 hover:text-primary transition-all"
                  onClick={() => router.back()}
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <NotificationsPopover />
              <div
                className="flex items-center gap-2 p-1 rounded-2xl bg-slate-50 border border-slate-100 cursor-pointer hover:border-primary/20 hover:bg-white transition-all"
                onClick={() => router.push('/dashboard/profile')}
              >
                <Avatar className="h-9 w-9 ring-2 ring-white shadow-sm shrink-0">
                  <AvatarImage src={profilePhoto} className="object-cover" />
                  <AvatarFallback className="bg-primary text-white font-black text-[9px]">{displayName[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto bg-white pb-24 scrollbar-hide overflow-x-hidden">
            <div className="p-5 md:p-8 max-w-full animate-fade-in">
              {children}
            </div>
          </main>

          <div className="sticky bottom-0 left-0 right-0 z-50 shrink-0 bg-white">
            <BottomNav />
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}