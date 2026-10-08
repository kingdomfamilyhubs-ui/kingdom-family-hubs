"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Users, 
  Globe, 
  Search, 
  Loader2, 
  Home, 
  Map as MapIcon,
  Heart,
  ChevronLeft,
  User,
  Waypoints,
  Menu,
  ChevronDown
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, doc } from "firebase/firestore";
import { useRouter, usePathname } from "next/navigation";
import { useTranslation } from "@/context/LanguageContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

/**
 * SCREEN 13: FAMILY HUB FINDER
 */
export default function HubDirectory() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");

  const hubsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "hubs"), orderBy("createdAt", "desc")) : null, 
    [firestore, user]
  );
  const { data: hubs, isLoading } = useCollection(hubsQuery);

  const filteredHubs = (hubs || []).filter(hub => 
    hub.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hub.city?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currentPath = (href: string) => pathname === href;

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-in pb-32 px-4 pt-6">
      <header className="flex items-center justify-between">
        <div className="h-10 w-10 bg-slate-50 rounded-full flex items-center justify-center">
           <ChevronLeft className="h-6 w-6 text-slate-400" />
        </div>
        <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center p-1.5">
               <Users className="h-full w-auto text-primary" />
            </div>
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">Find Your Family Hub</span>
        </div>
        <div className="h-10 w-10 bg-slate-50 rounded-full flex items-center justify-center">
           <Menu className="h-6 w-6 text-slate-400" />
        </div>
      </header>

      <div className="bg-slate-100 p-6 rounded-[2.5rem] space-y-6 shadow-inner">
         <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
               <Label className="text-[8px] font-black uppercase text-slate-500 ml-1">Country</Label>
               <Select defaultValue="Zambia"><SelectTrigger className="h-10 bg-white border-none rounded-xl text-[10px] font-black uppercase"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Zambia">Zambia</SelectItem></SelectContent></Select>
            </div>
            <div className="space-y-1">
               <Label className="text-[8px] font-black uppercase text-slate-500 ml-1">Province</Label>
               <Select defaultValue="Lusaka"><SelectTrigger className="h-10 bg-white border-none rounded-xl text-[10px] font-black uppercase"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Lusaka">Lusaka</SelectItem></SelectContent></Select>
            </div>
         </div>
         <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
               <Label className="text-[8px] font-black uppercase text-slate-500 ml-1">District</Label>
               <Select defaultValue="All"><SelectTrigger className="h-10 bg-white border-none rounded-xl text-[10px] font-black uppercase"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="All">All</SelectItem></SelectContent></Select>
            </div>
            <div className="space-y-1">
               <Label className="text-[8px] font-black uppercase text-slate-500 ml-1">City</Label>
               <Select defaultValue="All"><SelectTrigger className="h-10 bg-white border-none rounded-xl text-[10px] font-black uppercase"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="All">All</SelectItem></SelectContent></Select>
            </div>
         </div>
         <div className="grid grid-cols-3 gap-3">
            <Select defaultValue="All"><SelectTrigger className="h-10 bg-white border-none rounded-xl text-[9px] font-black uppercase"><SelectValue placeholder="Language" /></SelectTrigger></Select>
            <Select defaultValue="All"><SelectTrigger className="h-10 bg-white border-none rounded-xl text-[9px] font-black uppercase"><SelectValue placeholder="Age Group" /></SelectTrigger></Select>
            <Select defaultValue="All"><SelectTrigger className="h-10 bg-white border-none rounded-xl text-[9px] font-black uppercase"><SelectValue placeholder="Interest" /></SelectTrigger></Select>
         </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="py-20 text-center opacity-20"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>
        ) : filteredHubs.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 mx-2">
            <MapIcon className="h-12 w-12 mx-auto text-slate-200 mb-4" />
            <h3 className="text-lg font-black uppercase italic text-slate-300">No hubs found.</h3>
          </div>
        ) : filteredHubs.map((hub) => (
          <Card key={hub.id} className="rounded-3xl border-none shadow-md bg-white p-5 group hover:shadow-lg transition-all border border-slate-50">
             <div className="flex items-center gap-5">
                <Avatar className="h-20 w-16 md:h-24 md:w-20 rounded-2xl shadow-md shrink-0">
                  <AvatarImage src={`https://picsum.photos/seed/hub_${hub.id}/200/300`} className="object-cover" />
                  <AvatarFallback className="bg-primary text-white font-black">{hub.name[0]}</AvatarFallback>
                </Avatar>
                
                <div className="min-w-0 flex-1 space-y-3">
                   <div className="space-y-0.5">
                      <div className="flex items-center justify-between">
                         <h4 className="text-base font-black uppercase italic text-slate-900 truncate pr-4">{hub.name}</h4>
                         <span className="text-[8px] font-black text-slate-400 uppercase shrink-0">5.1 km</span>
                      </div>
                      <p className="text-[9px] font-bold text-[#0047ab] uppercase tracking-widest truncate">Leader: {hub.leaderName}</p>
                      <div className="flex items-center gap-2 mt-1">
                         <Badge variant="ghost" className="p-0 h-auto text-[7px] font-black text-slate-400 uppercase">Weekly</Badge>
                         <div className="h-1 w-1 rounded-full bg-slate-300" />
                         <Badge variant="ghost" className="p-0 h-auto text-[7px] font-black text-slate-400 uppercase">Physical</Badge>
                      </div>
                   </div>
                   <Button onClick={() => router.push(`/dashboard/hubs/${hub.id}`)} className="h-10 w-full bg-[#0047ab] text-white rounded-xl font-black uppercase text-[8px] shadow-sm active:scale-95 transition-all">
                      Request to Join
                   </Button>
                </div>
             </div>
          </Card>
        ))}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 h-24 flex items-center justify-around px-8 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] rounded-t-[2.5rem]">
         {[
           { icon: Home, label: "Home", href: "/dashboard/visitor-centre" },
           { icon: Waypoints, label: "Journey", href: "/dashboard/visitor-centre/journey" },
           { icon: Heart, label: "Prayer", href: "/dashboard/prayer-wall" },
           { icon: Users, label: "Family Hub", href: "/dashboard/hubs" },
           { icon: User, label: "Profile", href: "/dashboard/profile" }
         ].map((t) => (
           <button key={t.label} onClick={() => router.push(t.href)} className={cn("flex flex-col items-center gap-1.5 transition-all duration-300", currentPath(t.href) ? "text-[#0047ab] scale-110" : "text-slate-300")}>
              <t.icon className={cn("h-6 w-6", currentPath(t.href) && "fill-[#0047ab]")} />
              <span className="text-[8px] font-black uppercase tracking-widest">{t.label}</span>
           </button>
         ))}
      </nav>
    </div>
  );
}
