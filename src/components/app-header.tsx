"use client";

import React from "react";
import { Users, RotateCcw, Bell, Menu, Settings } from "lucide-react";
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
 * Calibrated to match the deep dark theme of the provided reference.
 */
export function AppHeader() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { language } = useTranslation();

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const displayName = profile?.fullName || user?.displayName || "Member";

  return (
    <header className="h-16 md:h-20 w-full flex items-center justify-between px-6 md:px-12 bg-transparent sticky top-0 z-40 shrink-0 border-b border-white/5">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="h-10 w-10 rounded-full bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-all" />
        
        <div className="flex items-center gap-4 border-l border-white/5 pl-4 md:pl-6 ml-2 md:ml-4">
          <div className="flex flex-col leading-none">
            <h1 className="text-sm font-black italic text-white uppercase leading-none">
              Family Hubs
            </h1>
            <span className="text-[7px] font-black text-primary uppercase tracking-[0.4em] mt-1 hidden sm:block">
              Sovereign Grid
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
           <NotificationsPopover />
           <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl text-slate-400 hover:text-primary hover:bg-primary/5 transition-all">
              <Settings className="h-5 w-5" />
           </Button>
           <AccountSwitcher />
        </div>
      </div>
    </header>
  );
}
