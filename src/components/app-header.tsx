"use client";

import React from "react";
import { Users, RotateCcw, Bell, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NotificationsPopover } from "@/components/notifications-popover";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useTranslation } from "@/context/LanguageContext";
import { useResolvedMedia } from "@/lib/media-vault";
import { AccountSwitcher } from "@/components/account-switcher";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * High-Fidelity App Header
 * Integrated with the Triple Account Switcher and Premium Styling.
 */
export function AppHeader() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { language } = useTranslation();

  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  const logoUrl = useResolvedMedia(landingSettings?.logoImageUrl);

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <header className="h-16 md:h-24 w-full flex items-center justify-between px-6 md:px-12 bg-white/80 backdrop-blur-xl sticky top-0 z-40 border-b border-slate-100 shrink-0">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="h-11 w-11 rounded-2xl bg-slate-50 hover:bg-primary hover:text-white transition-all shadow-sm" />
        
        <div className="flex items-center gap-4 border-l border-slate-100 pl-4 md:pl-6 ml-2 md:ml-4">
          <div className="shrink-0 flex items-center justify-center h-10 w-10 md:h-12 md:w-12">
            {logoUrl ? (
              <img src={logoUrl} className="h-full w-auto object-contain" alt="Logo" />
            ) : (
              <Users className="h-7 w-7 text-primary" />
            )}
          </div>
          <div className="flex flex-col leading-none">
            <h1 className="text-sm md:text-xl font-headline font-black italic tracking-tighter text-slate-900 uppercase leading-none">
              Family Hubs
            </h1>
            <p className="text-[7px] md:text-[9px] font-black text-primary uppercase tracking-[0.4em] mt-1 hidden sm:block">
              {language === 'ny' ? 'Lumikizani. Kukula. Atsogolere.' : 'Connect. Grow. Lead.'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleRefresh}
                className="h-11 w-11 rounded-2xl text-slate-300 hover:text-primary transition-all hidden md:flex"
              >
                <RotateCcw className="h-4.5 w-4.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="bg-primary text-white border-none rounded-xl">
              <p className="text-[9px] font-black uppercase">Refresh Grid</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <NotificationsPopover />
        
        <AccountSwitcher />
      </div>
    </header>
  );
}