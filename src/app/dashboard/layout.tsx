
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { BottomNav } from "@/components/bottom-nav";
import { useUser } from "@/firebase";
import { Loader2, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b0e14]">
        <Loader2 className="h-12 w-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <DashboardSidebar />
        <SidebarInset className="flex flex-col">
          <header className="flex h-20 items-center border-b px-6 bg-white sticky top-0 z-40 border-slate-100 shadow-sm">
            <SidebarTrigger className="md:hidden mr-4" />
            <div className="flex-1 flex items-center gap-4">
              <div className="bg-primary p-2.5 rounded-[1.2rem] shadow-lg shadow-primary/20">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div className="flex flex-col leading-[0.85]">
                <h1 className="font-headline text-2xl italic tracking-tighter text-[#1e293b] uppercase">
                  FAMILY HUB
                </h1>
                <span className="text-[10px] font-black tracking-[0.3em] text-primary uppercase mt-1">
                  THE MANDATE
                </span>
              </div>
            </div>
            <div className="flex items-center">
              <Avatar className="h-12 w-12 ring-4 ring-slate-50 shadow-sm">
                <AvatarImage src={user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`} />
                <AvatarFallback className="bg-primary text-white font-bold">{user?.email?.[0].toUpperCase()}</AvatarFallback>
              </Avatar>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto bg-gradient-to-br from-background to-secondary/30 pb-24 md:pb-0">
            {children}
          </main>
          <BottomNav />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
