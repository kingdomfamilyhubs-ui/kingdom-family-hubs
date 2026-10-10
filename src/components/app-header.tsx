
"use client";

import React from "react";
import { Users, RotateCcw } from "lucide-react";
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
 * Integrated with the Triple Account Switcher.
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
    <header className="h-16 md:h-20 w-full flex items-center justify-between px-4 md:px-8 bg-white/80 backdrop-blur-xl sticky top-0 z-40 border-b border-slate-100 shrink-0">
      <div className="flex items-center gap-2 md:gap-4">
        <SidebarTrigger className="h-9 w-9 md:h-10 md:w-10 rounded-xl hover:bg-slate-50 transition-colors" />
        
        <div className="flex items-center gap-3 border-l border-slate-100 pl-3 md:pl-4 ml-1 md:ml-2">
          <div className="shrink-0 flex items-center justify-center h-8 w-8 md:h-10 md:w-10">
            {logoUrl ? (
              <img src={logoUrl} className="h-full w-auto object-contain" alt="Logo" />
            ) : (
              <Users className="h-6 w-6 md:h-8 md:w-8 text-primary" />
            )}
          </div>
          <div className="flex flex-col leading-none">
            <h1 className="text-xs md:text-lg font-headline font-black italic tracking-tighter text-slate-900 uppercase leading-none">
              Family Hubs
            </h1>
            <p className="text-[7px] md:text-[8px] font-bold text-primary uppercase tracking-[0.3em] mt-0.5 hidden sm:block">
              {language === 'ny' ? 'Lumikizani. Kukula. Atsogolere. Pamodzi.' : 'Connect. Grow. Lead. Together.'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleRefresh}
                className="h-10 w-10 rounded-xl text-slate-400 hover:text-primary transition-all hidden md:flex"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="bg-[#0b0e14] text-white border-white/10">
              <p className="text-[9px] font-black uppercase">Refresh Signal</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <NotificationsPopover />
        
        <AccountSwitcher />
      </div>
    </header>
  );
}
