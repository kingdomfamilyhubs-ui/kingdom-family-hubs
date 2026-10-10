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
  LogOut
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
  const { perspective, setPerspective, availablePerspectives, isAdmin } = usePerspective();
  const { user } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();

  const userRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "users", user.uid) : null,
    [firestore, user]
  );
  const { data: userData } = useDoc(userRef);

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/');
  };

  const ACCOUNTS = [
    {
      id: 'VISITOR' as Perspective,
      name: 'Visitor Centre',
      desc: 'Orientation & Guest Protocols',
      icon: Globe,
      color: 'text-blue-500',
      status: 'Active'
    },
    {
      id: 'HUB' as Perspective,
      name: 'Family Hub',
      desc: 'Community & Social Grid',
      icon: Users,
      color: 'text-emerald-500',
      status: 'Active'
    },
    {
      id: 'CHURCH' as Perspective,
      name: 'G.I.F.G.C. Command',
      desc: 'Institutional Mandate',
      icon: Crown,
      color: 'text-amber-500',
      status: availablePerspectives.includes('CHURCH') ? 'Citizen Verified' : 'Locked'
    }
  ];

  const displayName = profile?.fullName || user?.displayName || "Member";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div className="flex items-center gap-3 pl-2 md:pl-4 border-l border-slate-100 cursor-pointer group">
          <div className="flex flex-col items-end text-right hidden md:flex">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black uppercase italic text-slate-900 group-hover:text-primary transition-colors leading-none">
                {displayName}
              </span>
              {isAdmin && <Badge className="bg-primary text-white border-none text-[6px] px-1 py-0 rounded-full animate-pulse">ADMIN</Badge>}
            </div>
            <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest mt-1">
              {perspective.replace('_', ' ')} MANTLE
            </span>
          </div>
          <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-9 w-9 md:h-10 md:w-10 ring-2 ring-white shadow-sm group-hover:ring-primary/20 transition-all" />
        </div>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-80 p-0 rounded-[2.5rem] bg-white border-slate-100 shadow-2xl overflow-hidden mt-2">
        <div className="p-6 bg-slate-50 border-b border-slate-100">
           <div className="flex items-center gap-4">
              <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-12 w-12 rounded-2xl shadow-md" />
              <div className="min-w-0">
                 <h4 className="font-black uppercase italic text-sm text-slate-900 truncate">{displayName}</h4>
                 <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate">{user?.email}</p>
              </div>
           </div>
        </div>

        <div className="p-2 space-y-1">
          <DropdownMenuLabel className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em] px-4 py-2">Switch Perspective</DropdownMenuLabel>
          {ACCOUNTS.map((acc) => {
            const isActive = perspective === acc.id;
            const isAuthorized = availablePerspectives.includes(acc.id);
            const Icon = acc.icon;

            return (
              <DropdownMenuItem 
                key={acc.id} 
                disabled={!isAuthorized}
                onClick={() => isAuthorized && setPerspective(acc.id)}
                className={cn(
                  "rounded-2xl p-4 flex items-center justify-between group cursor-pointer transition-all",
                  isActive ? "bg-primary/5 border border-primary/10 shadow-sm" : "hover:bg-slate-50"
                )}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className={cn(
                    "h-10 w-10 rounded-xl flex items-center justify-center transition-all",
                    isActive ? "bg-primary text-white" : isAuthorized ? "bg-slate-100 text-slate-400" : "bg-slate-50 text-slate-200"
                  )}>
                    {isAuthorized ? <Icon className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={cn("text-xs font-black uppercase italic", isActive ? "text-slate-900" : "text-slate-500")}>
                        {acc.name}
                      </span>
                      {isActive && <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                    </div>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest truncate">{acc.desc}</p>
                  </div>
                </div>
                
                {isAuthorized ? (
                  isActive && <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                ) : (
                  <Button variant="ghost" className="h-7 px-3 text-[7px] font-black uppercase bg-primary/5 text-primary rounded-lg">Request Access</Button>
                )}
              </DropdownMenuItem>
            );
          })}
        </div>

        <DropdownMenuSeparator className="bg-slate-100" />
        
        <div className="p-4 space-y-1">
          <DropdownMenuItem onClick={() => router.push('/dashboard/profile/edit')} className="rounded-xl h-11 text-[9px] font-black uppercase tracking-widest gap-3 focus:bg-slate-50 cursor-pointer">
            <Settings className="h-4 w-4 text-slate-400" /> Account Settings
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push('/privacy')} className="rounded-xl h-11 text-[9px] font-black uppercase tracking-widest gap-3 focus:bg-slate-50 cursor-pointer">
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
