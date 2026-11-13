"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, doc, serverTimestamp } from "firebase/firestore";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  ChevronLeft, 
  Search, 
  Loader2, 
  ShieldCheck,
  CalendarCheck,
  Clock,
  CheckCircle2,
  Users
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { SmartAvatar } from "@/components/smart-avatar";
import { useToast } from "@/hooks/use-toast";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";

const CHURCH_ID = "global-grid";

export default function AdultAttendanceTerminal() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedService, setSelectedService] = useState("SUNDAY");

  const membersQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/members`), orderBy("lastName", "asc")) : null,
    [firestore]
  );
  const { data: members, isLoading: membersLoading } = useCollection(membersQuery);

  const attendanceRef = useMemoFirebase(() => 
    firestore ? doc(firestore, `churches/${CHURCH_ID}/ministries/adult/attendance`, `${selectedDate}_${selectedService}`) : null,
    [firestore, selectedDate, selectedService]
  );
  const { data: attendance } = useDoc(attendanceRef);

  const handleToggleAttendance = (memberId: string) => {
    if (!attendanceRef || !firestore) return;
    const currentPresent = attendance?.presentUserIds || [];
    const isPresent = currentPresent.includes(memberId);
    
    const newPresent = isPresent 
      ? currentPresent.filter((id: string) => id !== memberId)
      : [...currentPresent, memberId];

    setDocumentNonBlocking(attendanceRef, {
      id: `${selectedDate}_${selectedService}`,
      date: selectedDate,
      service: selectedService,
      presentUserIds: newPresent,
      updatedAt: serverTimestamp(),
      recordedBy: user?.uid
    }, { merge: true });

    toast({ title: isPresent ? "Signal Rescinded" : "Presence Logged" });
  };

  const filteredMembers = (members || []).filter(m => 
    m.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 mb-4 text-black border border-slate-100" onClick={() => router.push('/dashboard/ministries/adult')}>
              <ChevronLeft className="h-4 w-4 mr-2" /> Back
            </Button>
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <CalendarCheck className="h-5 w-5" />
              Attendance Command
            </div>
            <h2 className="text-4xl font-black italic uppercase leading-none text-black">Presence Log</h2>
          </div>
          
          <div className="flex gap-4 flex-wrap">
             <div className="space-y-1">
                <Label className="text-[8px] font-black uppercase text-slate-500 ml-1">Grid Date</Label>
                <Input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="h-10 rounded-xl bg-white border-slate-200 text-black" />
             </div>
             <div className="space-y-1">
                <Label className="text-[8px] font-black uppercase text-slate-500 ml-1">Service Signal</Label>
                <Select value={selectedService} onValueChange={setSelectedService}>
                   <SelectTrigger className="h-10 rounded-xl bg-white border-slate-200 text-[10px] font-black uppercase w-44 text-black"><SelectValue /></SelectTrigger>
                   <SelectContent>
                      <SelectItem value="SUNDAY" className="text-black">Sunday Service</SelectItem>
                      <SelectItem value="WEDNESDAY" className="text-black">Mid-Week</SelectItem>
                      <SelectItem value="PRAYER" className="text-black">Prayer Night</SelectItem>
                   </SelectContent>
                </Select>
             </div>
          </div>
        </div>
      </header>

      <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-50 mx-1">
        <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-6">
           <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
              <Input placeholder="Scan roster..." className="pl-12 h-12 bg-slate-50 border-none rounded-xl text-xs text-black" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
           </div>
           <div className="flex items-center gap-6">
              <div className="text-right">
                 <span className="text-[8px] font-black text-slate-400 uppercase">Synchronized</span>
                 <p className="text-sm font-black text-primary">{(attendance?.presentUserIds?.length || 0)} / {members?.length || 0}</p>
              </div>
              <div className="h-10 w-px bg-slate-100" />
              <ShieldCheck className="h-6 w-6 text-emerald-500" />
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1 p-8">
           {membersLoading ? (
             <div className="col-span-full py-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary opacity-20" /></div>
           ) : filteredMembers.map(m => {
             const isPresent = (attendance?.presentUserIds || []).includes(m.id);
             return (
               <div 
                 key={m.id} 
                 className={cn(
                   "p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all border border-transparent",
                   isPresent ? "bg-emerald-50 border-emerald-100" : "hover:bg-slate-50"
                 )}
                 onClick={() => handleToggleAttendance(m.id)}
               >
                  <div className="flex items-center gap-4 min-w-0">
                     <SmartAvatar src={m.photoURL} fallback={m.firstName[0]} className="h-10 w-10 rounded-xl" />
                     <div className="min-w-0 text-left">
                        <p className="text-[11px] font-black uppercase italic text-black truncate">{m.firstName} {m.lastName}</p>
                        <p className="text-[8px] font-bold text-slate-400 uppercase truncate">{m.city}</p>
                     </div>
                  </div>
                  <Checkbox checked={isPresent} className="h-6 w-6 rounded-lg data-[state=checked]:bg-emerald-500" />
               </div>
             );
           })}
        </div>
      </div>
    </div>
  );
}
