"use client";

import React from "react";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { AccountSwitcher } from "@/components/account-switcher";

/**
 * High-Fidelity App Header
 * Re-engineered with a clean white surface to provide a professional top-bar contrast.
 */
export function AppHeader() {
  const { user } = useUser();
  const firestore = useFirestore();

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  return (
    <header className="h-16 md:h-20 w-full flex items-center justify-between px-6 md:px-12 bg-white sticky top-0 z-40 shrink-0 border-b border-slate-100">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="h-10 w-10 rounded-full bg-slate-50 text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all" />
        
        <div className="flex items-center gap-4 border-l border-slate-100 pl-4 md:pl-6 ml-2 md:ml-4">
          <div className="flex flex-col leading-none">
            <h1 className="text-sm font-black italic text-slate-900 uppercase leading-none">
              Family Hubs
            </h1>
            <span className="text-[7px] font-black text-primary uppercase tracking-[0.4em] mt-1 hidden sm:block">
              Sovereign Grid
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <AccountSwitcher />
      </div>
    </header>
  );
}
