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
  children: React.PreactNode;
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
      <div className="flex min-h-screen w-full bg-[#f1f5f9] justify-center overflow-x-hidden p-0 md:p-4">
        <DashboardSidebar />

        {/* MOBILE MODE VIEWPORT: Constrained width, centered portrait view for professional phone-first functioning */}
        <SidebarInset className="flex flex-col w-full max-w-[480px] bg-white md:rounded-[3.5rem] shadow-[0_0_100px_rgba(0,0,0,0.15)] relative overflow-hidden border-x border-slate-200/50 h-full md:h-[94vh] md:my-auto">
          <header className="flex h-20 items-center justify-between px-6 bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)]">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <div className="flex items-center gap-1 ml-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-xl text-slate-400"
                  onClick={() => router.back()}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <NotificationsPopover />
              <div
                className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-2xl bg-slate-50 border border-slate-100 cursor-pointer hover:border-primary/20 transition-all group"
                onClick={() => router.push('/dashboard/profile')}
              >
                <Avatar className="h-9 w-9 ring-2 ring-white shadow-md">
                  <AvatarImage src={profilePhoto} />
                  <AvatarFallback className="bg-primary text-white font-black text-xs">{displayName[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto bg-gradient-to-br from-white to-slate-50/50 pb-24 scrollbar-hide">
            <div className="p-4 md:p-6 max-w-full overflow-x-hidden">
              {children}
            </div>
          </main>

          <div className="sticky bottom-0 left-0 right-0 z-50">
            <BottomNav />
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}