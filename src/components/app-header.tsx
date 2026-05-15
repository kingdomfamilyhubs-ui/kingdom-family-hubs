"use client";

import React from "react";
import { Users, ChevronLeft, Search, MessageSquare } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { NotificationsPopover } from "@/components/notifications-popover";
import { useUser, useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

/**
 * High-Fidelity App Header
 * Centralizes institutional branding and system intelligence (notifications/presence).
 * Optimized for professional mobile presentation.
 * UPDATED: Added strategic communication link near the notification hub.
 */
export function AppHeader() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const profileRef = useMemoFirebase(() =>
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const presenceRef = useMemoFirebase(() => 
    user ? doc(firestore, "presence", user.uid) : null,
    [firestore, user]
  );
  const { data: presence } = useDoc(presenceRef);

  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Member";
  const firstName = displayName.split(' ')[0];
  const profilePhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`;
  const isOnline = presence?.status === "online";

  return (
    <header className="h-16 md:h-20 w-full flex items-center justify-between px-4 md:px-8 bg-white/80 backdrop-blur-xl sticky top-0 z-40 border-b border-slate-100 shrink-0">
      <div className="flex items-center gap-2 md:gap-4">
        <div className="flex items-center">
          <SidebarTrigger className="h-9 w-9 md:h-10 md:w-10 rounded-xl hover:bg-slate-50 transition-colors" />
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 md:h-9 md:w-9 rounded-xl text-slate-400 hover:text-primary transition-all md:hidden ml-1"
            onClick={() => router.back()}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </div>
        
        <div className="flex items-center gap-3 border-l border-slate-100 pl-3 md:pl-4 ml-1 md:ml-2">
          <div className="bg-primary p-1.5 md:p-2 rounded-lg md:rounded-xl shadow-lg shadow-primary/20 shrink-0">
            <Users className="h-3.5 w-3.5 md:h-4 md:w-4 text-white" />
          </div>
          <div className="flex flex-col leading-none">
            <h1 className="text-sm md:text-xl font-headline font-black italic tracking-tighter text-slate-900 uppercase">
              Family Hubs
            </h1>
            <p className="text-[7px] md:text-[9px] font-bold text-primary uppercase tracking-[0.2em] md:tracking-[0.3em] mt-0.5 hidden sm:block">
              Connect. Grow. Lead. Together.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-6">
        <div className="hidden lg:flex relative w-64">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
           <input 
             placeholder="Search network..." 
             className="w-full bg-slate-50 border-none rounded-xl h-10 pl-10 text-[10px] font-black uppercase tracking-widest focus:ring-1 focus:ring-primary outline-none transition-all" 
           />
        </div>

        <div className="flex items-center gap-1 md:gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-11 w-11 rounded-2xl text-slate-400 hover:text-primary hover:bg-primary/5 transition-all"
            onClick={() => router.push('/dashboard/communications')}
          >
            <MessageSquare className="h-5 w-5" />
          </Button>
          
          <NotificationsPopover />
          
          <div 
            className="flex items-center gap-3 pl-2 md:pl-4 border-l border-slate-100 cursor-pointer group"
            onClick={() => router.push('/dashboard/profile')}
          >
            <div className="flex flex-col items-end text-right hidden md:flex">
              <span className="text-sm font-black uppercase italic text-slate-900 group-hover:text-primary transition-colors leading-none">
                {firstName}
              </span>
              <div className="flex items-center gap-1.5 mt-1">
                <div className={cn(
                  "h-1.5 w-1.5 rounded-full transition-all duration-1000",
                  isOnline ? "bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-300"
                )} />
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                  {isOnline ? "Online" : "Offline"}
                </span>
              </div>
            </div>
            <div className="relative shrink-0">
              <Avatar className="h-8 w-8 md:h-10 md:w-10 ring-2 ring-white shadow-sm group-hover:ring-primary/20 transition-all">
                <AvatarImage src={profilePhoto} className="object-cover" />
                <AvatarFallback className="bg-primary text-white font-black text-[9px]">
                  {firstName[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className={cn(
                "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white md:hidden transition-colors duration-500",
                isOnline ? "bg-emerald-500" : "bg-slate-300"
              )} />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}