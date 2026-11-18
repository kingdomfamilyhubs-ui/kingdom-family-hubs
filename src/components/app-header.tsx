"use client";

import React from "react";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { doc, query, collection, where } from "firebase/firestore";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { AccountSwitcher } from "@/components/account-switcher";
import { NotificationsPopover } from "@/components/notifications-popover";
import { Settings, Users, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useResolvedMedia } from "@/lib/media-vault";
import { useRouter } from "next/navigation";

/**
 * High-Fidelity App Header
 * Re-engineered with a clean white surface and full command icons (Logo, Notifications, Settings).
 * UPDATED: Integrated Direct Message coordinate for rapid communication access.
 */
export function AppHeader() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  const logoUrl = useResolvedMedia(landingSettings?.logoImageUrl);

  // UNREAD MESSAGE SIGNAL DETECTION
  const convosQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, "conversations"), 
      where("participantIds", "array-contains", user.uid)
    );
  }, [user, firestore]);
  const { data: convos } = useCollection(convosQuery);
  
  const unreadCount = React.useMemo(() => {
    if (!user || !convos) return 0;
    return convos.filter(c => {
      const myLastRead = c.lastRead?.[user.uid]?.toMillis ? c.lastRead[user.uid].toMillis() : 0;
      const lastUpdated = c.updatedAt?.toMillis ? c.updatedAt.toMillis() : 0;
      return lastUpdated > myLastRead;
    }).length;
  }, [convos, user]);

  return (
    <header className="h-16 md:h-20 w-full flex items-center justify-between px-6 md:px-12 bg-white sticky top-0 z-40 shrink-0 border-b border-slate-100">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="h-10 w-10 rounded-full bg-slate-50 text-slate-400 hover:text-black hover:bg-slate-100 transition-all" />
        
        <div className="flex items-center gap-4 border-l border-slate-100 pl-4 md:pl-6 ml-2 md:ml-4">
          <div className="h-8 w-8 md:h-10 md:w-10 flex items-center justify-center shrink-0">
            {logoUrl ? (
              <img src={logoUrl} className="h-full w-auto object-contain" alt="Logo" />
            ) : (
              <Users className="h-6 w-6 text-primary" />
            )}
          </div>
          <div className="flex flex-col leading-none">
            <h1 className="text-sm font-black italic text-black uppercase leading-none">
              Family Hubs
            </h1>
            <span className="text-[7px] font-black text-primary uppercase tracking-[0.4em] mt-1 hidden sm:block">
              Sovereign Grid
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => router.push('/dashboard/communications')}
          className="h-11 w-11 rounded-2xl text-slate-400 hover:text-primary hover:bg-primary/5 transition-all relative"
        >
          <MessageSquare className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-2.5 right-2.5 h-4 w-4 bg-primary text-white text-[8px] font-black flex items-center justify-center rounded-full border-2 border-white animate-in zoom-in">
              {unreadCount}
            </span>
          )}
        </Button>
        <NotificationsPopover />
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => router.push('/dashboard/profile/edit')}
          className="h-11 w-11 rounded-2xl text-slate-400 hover:text-primary hover:bg-primary/5 transition-all"
        >
          <Settings className="h-5 w-5" />
        </Button>
        <AccountSwitcher />
      </div>
    </header>
  );
}