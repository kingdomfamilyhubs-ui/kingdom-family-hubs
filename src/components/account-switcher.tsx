'use client';

import React from 'react';
import { usePerspective, Perspective } from '@/context/PerspectiveContext';
import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { 
  Users, 
  Globe, 
  Crown, 
  CheckCircle2, 
  Lock, 
  ChevronRight,
  ShieldCheck,
  Zap,
  Settings,
  ShieldAlert,
  LogOut,
  Clock
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SmartAvatar } from '@/components/smart-avatar';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { useAuth } from '@/firebase';

export function AccountSwitcher() {
  const { 
    perspective, 
    setPerspective, 
    availablePerspectives, 
    isAdmin, 
    isEligible, 
    countdownText,
    eligibilityDate
  } = usePerspective();
  const { user } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const handleLogout = async () => {
    await signOut(auth!);
    router.push('/');
  };

  const ACCOUNTS = [
    {
      id: 'VISITOR' as Perspective,
      name: 'Visitor Account',
      desc: 'Orientation & Guest Protocols',
      icon: Globe,
      color: 'text-blue-500',
      status: 'Active'
    },
    {
      id: 'HUB' as Perspective,
      name: 'Family Hubs',
      desc: (isEligible || isAdmin) ? 'Community & Social Grid' : 'Locked until 30-day period is complete.',
      icon: Users,
      color: 'text-emerald-500',
      status: (isEligible || isAdmin) ? 'Active' : 'Locked'
    },
    {
      id: 'CHURCH' as Perspective,
      name: 'Kingdom Citizenship',
      desc: (isEligible || isAdmin) ? 'Official Digital Church Environment' : 'Available after 30 days, subject to approval.',
      icon: Crown,
      color: 'text-amber-500',
      status: ((availablePerspectives.includes('CHURCH') && isEligible) || isAdmin) ? 'Citizen Verified' : 'Locked'
    }
  ];

  const displayName = profile?.fullName || user?.displayName || "Member";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div className="flex items-center gap-3 pl-2 md:pl-4 border-l border-slate-100 cursor-pointer group">
          <div className="flex flex-col items-end text-right hidden md:flex">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black uppercase italic text-black group-hover:text-primary transition-colors leading-none">
                {displayName}
              </span>
              {isAdmin && <Badge className="bg-primary text-white border-none text-[6px] px-1 py-0 rounded-full animate-pulse">ADMIN</Badge>}
            </div>
            <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest mt-1">
              {perspective.replace('_', ' ')} MANTLE
            </span>
          </div>
          <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-9 w-9 md:h-10 md:w-10 ring-2 ring-slate-100 shadow-sm group-hover:ring-primary/20 transition-all" />
        </div>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-80 p-0 rounded-[2.5rem] bg-white border-slate-100 shadow-2xl overflow-hidden mt-2">
        <div className="p-6 bg-slate-50 border-b border-slate-100">
           <div className="flex items-center gap-4">
              <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-12 w-12 rounded-2xl shadow-md" />
              <div className="min-w-0">
                 <div className="flex items-center gap-2">
                   <h4 className="font-black uppercase italic text-sm text-black truncate">{displayName}</h4>
                   {isAdmin && <Badge className="bg-primary text-white border-none text-[6px] px-1 py-0 rounded-full">ADMIN</Badge>}
                 </div>
                 <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate">{user?.email}</p>
              </div>
           </div>
           
           {!isEligible && !isAdmin && countdownText && (
             <div className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-100 flex items-center gap-3">
               <Clock className="h-4 w-4 text-amber-600 shrink-0" />
               <div className="flex flex-col">
                 <span className="text-[7px] font-black text-amber-700 uppercase tracking-widest leading-none">Eligibility Window</span>
                 <p className="text-[9px] font-bold text-amber-600 mt-1">Upgrade in {countdownText}</p>
               </div>
             </div>
           )}
        </div>

        <div className="p-2 space-y-1 max-h-[400px] overflow-y-auto scrollbar-hide">
          <DropdownMenuLabel className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em] px-4 py-2">Select Perspective</DropdownMenuLabel>
          {ACCOUNTS.map((acc) => {
            const isActive = perspective === acc.id;
            const isAuthorized = availablePerspectives.includes(acc.id) || isAdmin;
            const Icon = acc.icon;

            return (
              <DropdownMenuItem 
                key={acc.id} 
                disabled={!isAuthorized}
                onClick={() => isAuthorized && setPerspective(acc.id)}
                className={cn(
                  "rounded-2xl p-4 flex flex-col gap-1 items-start transition-all",
                  isActive ? "bg-primary/5 border border-primary/10 shadow-sm" : isAuthorized ? "hover:bg-slate-50 cursor-pointer" : "opacity-50 grayscale cursor-not-allowed"
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "h-8 w-8 rounded-lg flex items-center justify-center transition-all",
                      isActive ? "bg-primary text-white" : isAuthorized ? "bg-slate-100 text-slate-400" : "bg-slate-50 text-slate-200"
                    )}>
                      {isAuthorized ? <Icon className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                    </div>
                    <span className={cn("text-xs font-black uppercase italic", isActive ? "text-black" : "text-slate-500")}>
                      {acc.name}
                    </span>
                  </div>
                  {isActive && <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />}
                </div>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest pl-11 leading-tight">
                  {isAdmin ? "Full Command Access" : acc.desc}
                </p>
                {!isAuthorized && !isAdmin && acc.id !== 'VISITOR' && eligibilityDate && (
                  <div className="mt-2 pl-11">
                    <Badge variant="outline" className="text-[6px] font-black uppercase border-slate-200 text-slate-400">
                      Available: {eligibilityDate.toLocaleDateString()}
                    </Badge>
                  </div>
                )}
              </DropdownMenuItem>
            );
          })}
        </div>

        <DropdownMenuSeparator className="bg-slate-100" />
        
        <div className="p-4 space-y-1">
          <DropdownMenuItem onClick={() => router.push('/dashboard/profile/edit')} className="rounded-xl h-11 text-[9px] font-black uppercase tracking-widest gap-3 focus:bg-slate-50 cursor-pointer text-black">
            <Settings className="h-4 w-4 text-slate-400" /> Account Settings
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push('/privacy')} className="rounded-xl h-11 text-[9px] font-black uppercase tracking-widest gap-3 focus:bg-slate-50 cursor-pointer text-black">
            <ShieldAlert className="h-4 w-4 text-slate-400" /> Privacy & Security
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleLogout} className="rounded-xl h-11 text-[9px] font-black uppercase tracking-widest gap-3 text-red-500 focus:bg-red-50 cursor-pointer mt-2">
            <LogOut className="h-4 w-4" /> Sign Out
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
