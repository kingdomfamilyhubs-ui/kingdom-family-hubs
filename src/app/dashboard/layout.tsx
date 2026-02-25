
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { BottomNav } from "@/components/bottom-nav";
import { useUser } from "@/firebase";
import { Loader2, Users, Bell, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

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

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-[#f8fafc]">
        <DashboardSidebar />
        <SidebarInset className="flex flex-col">
          <header className="flex h-20 items-center justify-between px-8 bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)]">
            <div className="flex items-center gap-6">
              <SidebarTrigger className="md:hidden" />
              <div className="hidden md:flex items-center gap-3 px-4 py-2 rounded-2xl bg-slate-50 border border-slate-100 group transition-all focus-within:ring-2 focus-within:ring-primary/10 focus-within:bg-white focus-within:border-primary/20">
                <Search className="h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                <input 
                  type="text" 
                  placeholder="Global Search..." 
                  className="bg-transparent border-none outline-none text-sm font-medium w-64 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl text-slate-400 hover:text-primary hover:bg-primary/5 transition-all relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-3 right-3 h-2 w-2 bg-red-500 rounded-full border-2 border-white" />
              </Button>
              
              <div className="h-8 w-px bg-slate-100 mx-2" />

              <div 
                className="flex items-center gap-4 pl-4 pr-1 py-1 rounded-3xl bg-slate-50 border border-slate-100 cursor-pointer hover:border-primary/20 transition-all group"
                onClick={() => router.push('/dashboard/profile')}
              >
                <div className="flex flex-col items-end leading-none">
                  <span className="text-xs font-black uppercase tracking-tight text-slate-900">{user?.displayName || user?.email?.split('@')[0] || "Citizen Admin"}</span>
                  <span className="text-[9px] font-black tracking-widest text-primary uppercase mt-1">Sector Lead</span>
                </div>
                <Avatar className="h-11 w-11 ring-4 ring-white shadow-md transition-transform group-hover:scale-95">
                  <AvatarImage src={user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`} />
                  <AvatarFallback className="bg-primary text-white font-black">{user?.email?.[0].toUpperCase()}</AvatarFallback>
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
