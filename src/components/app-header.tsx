"use client";

import React from "react";
import { Users, MessageSquare, CheckCircle2, Globe, RotateCcw, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { NotificationsPopover } from "@/components/notifications-popover";
import { useUser, useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { SmartAvatar } from "@/components/smart-avatar";
import { useTranslation } from "@/context/LanguageContext";
import { useResolvedMedia } from "@/lib/media-vault";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null) => {
  return email && ADMIN_EMAILS.includes(email.toLowerCase());
};

/**
 * High-Fidelity App Header
 * Centralizes institutional branding and system intelligence.
 */
export function AppHeader() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { t, language, setLanguage } = useTranslation();

  const userRef = useMemoFirebase(() =>
    user ? doc(firestore, "users", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(userRef);

  const landingSettingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);
  const logoUrl = useResolvedMedia(landingSettings?.logoImageUrl);

  const displayName = profile?.displayName || user?.displayName || "Member";
  const isOnline = !!profile?.isOnline;
  const isVerified = !!profile?.isVerified || checkIsAdmin(user?.email);

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <header className="h-16 md:h-20 w-full flex items-center justify-between px-4 md:px-8 bg-white/80 backdrop-blur-xl sticky top-0 z-40 border-b border-slate-100 shrink-0">
      <div className="flex items-center gap-2 md:gap-4">
        <SidebarTrigger className="h-9 w-9 md:h-10 md:w-10 rounded-xl hover:bg-slate-50 transition-colors" />
        
        <div className="flex items-center gap-3 border-l border-slate-100 pl-3 md:pl-4 ml-1 md:ml-2">
          <div className="bg-primary p-1 md:p-1.5 rounded-lg md:rounded-xl shadow-lg shadow-primary/20 shrink-0 flex items-center justify-center overflow-hidden h-9 w-9 md:h-11 md:w-11">
            {logoUrl ? (
              <img src={logoUrl} className="w-full h-full object-contain" alt="Logo" />
            ) : (
              <Users className="h-3.5 w-3.5 md:h-5 md:w-5 text-white" />
            )}
          </div>
          <div className="flex flex-col leading-none">
            <div className="flex items-center gap-2">
              <h1 className="text-sm md:text-xl font-headline font-black italic tracking-tighter text-slate-900 uppercase leading-none">
                Family Hubs
              </h1>
            </div>
            <p className="text-[7px] md:text-[9px] font-bold text-primary uppercase tracking-[0.3em] mt-0.5 hidden sm:block">
              {language === 'ny' ? 'Lumikizani. Kukula. Atsogolere. Pamodzi.' : 'Connect. Grow. Lead. Together.'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-6">
        <div className="flex items-center gap-1 md:gap-3">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={handleRefresh}
                  className="h-11 w-11 rounded-2xl text-slate-400 hover:text-primary transition-all"
                >
                  <RotateCcw className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="bg-[#0b0e14] text-white border-white/10">
                <p className="text-[9px] font-black uppercase">Refresh Signal</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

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
            onClick={() => user && router.push(`/dashboard/user/${user.uid}`)}
          >
            <div className="flex flex-col items-end text-right hidden md:flex">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black uppercase italic text-slate-900 group-hover:text-primary transition-colors leading-none">
                  {displayName}
                </span>
                {isVerified && (
                   <div className="h-3.5 w-3.5 bg-blue-500 rounded-full flex items-center justify-center shadow-sm">
                      <CheckCircle2 className="h-2 w-2 text-white" />
                   </div>
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <div className={cn(
                  "h-1.5 w-1.5 rounded-full transition-all duration-1000",
                  isOnline ? "bg-emerald-500 animate-pulse" : "bg-slate-300"
                )} />
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                  {isOnline ? "Online" : "Offline"}
                </span>
              </div>
            </div>
            <SmartAvatar src={profile?.profilePhotoUrl} fallback={displayName[0]?.toUpperCase()} className="h-8 w-8 md:h-10 md:w-10 ring-2 ring-white shadow-sm transition-all" />
          </div>
        </div>
      </div>
    </header>
  );
}