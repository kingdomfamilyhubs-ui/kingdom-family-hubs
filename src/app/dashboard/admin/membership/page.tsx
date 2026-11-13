"use client";

import React, { useState } from "react";
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { convertVisitorToCitizen } from "@/lib/visitor-centre";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Crown, 
  ShieldCheck, 
  Loader2, 
  Users, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Filter,
  History,
  Activity,
  Zap,
  Clock,
  ArrowRight,
  MoreHorizontal,
  Mail,
  UserCheck
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { SmartAvatar } from "@/components/smart-avatar";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { sendNotification } from "@/lib/notifications";

/**
 * HIGH COMMAND MEMBERSHIP TERMINAL
 * Authorized suite for reviewing and approving citizenship applications.
 */
export default function MembershipAdmin() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [filter, setFilter] = useState("PENDING");
  const [searchTerm, setSearchTerm] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);

  const appsQuery = useMemoFirebase(() => 
    query(collection(firestore, "membership_applications"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: applications, isLoading } = useCollection(appsQuery);

  const filteredApps = (applications || []).filter(app => {
    const matchesFilter = filter === "ALL" || app.status === filter;
    const matchesSearch = app.userName?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleApprove = async (app: any) => {
    if (!user) return;
    setProcessingId(app.id);
    try {
      const membershipId = `GIFGC-${Math.random().toString(36).substring(7).toUpperCase()}`;
      
      // 1. Process Conversion (Internal logic already uses non-blocking helpers mostly)
      await convertVisitorToCitizen(firestore, app.userId, user.uid, membershipId);
      
      // 2. Update Application Status (Non-Blocking)
      updateDocumentNonBlocking(doc(firestore, "membership_applications", app.id), {
        status: "APPROVED",
        approvedBy: user.uid,
        updatedAt: serverTimestamp()
      });

      sendNotification(firestore!, app.userId, {
        title: "Citizenship Authorized",
        message: `Congratulations! Your application for Kingdom Citizenship has been approved. Mantle ID: ${membershipId}`,
        type: "SUCCESS",
        href: `/dashboard/profile`
      });

      toast({ title: "Citizen Approved", description: `Mantle established for ${app.userName}.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Conversion Failed" });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = (app: any) => {
    updateDocumentNonBlocking(doc(firestore, "membership_applications", app.id), {
      status: "REJECTED",
      updatedAt: serverTimestamp()
    });

    sendNotification(firestore!, app.userId, {
      title: "Application Status",
      message: `Your citizenship application review has concluded. Contact HQ for further briefings.`,
      type: "ALERT"
    });

    toast({ title: "Application Rejected" });
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1 text-black">
      <header className="space-y-4 px-1">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <Crown className="h-5 w-5" />
          Mantle Authorization Terminal
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Membership Review</h2>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Vetting digital citizenship coordinates</p>
          </div>
          
          <Tabs value={filter} onValueChange={setFilter} className="w-full md:w-auto">
            <TabsList className="bg-slate-100 p-1 rounded-2xl h-12 w-full flex">
              <TabsTrigger value="PENDING" className="flex-1 rounded-xl font-black uppercase italic text-[9px]">Pending</TabsTrigger>
              <TabsTrigger value="APPROVED" className="flex-1 rounded-xl font-black uppercase italic text-[9px]">Approved</TabsTrigger>
              <TabsTrigger value="ALL" className="flex-1 rounded-xl font-black uppercase italic text-[9px]">All History</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="relative group pt-4">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search by name..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 px-1">
        {isLoading ? (
          <div className="py-20 text-center opacity-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
        ) : filteredApps.length === 0 ? (
          <Card className="rounded-[3rem] border-none bg-slate-50 p-24 text-center space-y-4 border-2 border-dashed border-slate-100">
             <UserCheck className="h-12 w-12 mx-auto text-slate-200 mb-4" />
             <p className="text-[10px] font-black uppercase text-slate-400">Application Queue Clear</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredApps.map((app) => (
              <Card key={app.id} className={cn(
                "rounded-[2.5rem] border-none shadow-md bg-white p-6 md:p-8 hover:shadow-xl transition-all border border-slate-50 group",
                app.status === 'APPROVED' && "opacity-60"
              )}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                   <div className="flex items-center gap-6 flex-1 min-w-0">
                      <SmartAvatar src={app.userAvatar} fallback={app.userName[0]} className="h-16 w-16 md:h-20 md:w-20 rounded-3xl ring-4 ring-slate-50 shrink-0 shadow-lg" />
                      <div className="min-w-0 flex-1">
                         <div className="flex items-center gap-3 mb-2">
                            <h4 className="text-xl font-black uppercase italic text-slate-900 truncate">{app.userName}</h4>
                            <Badge className={cn("text-white border-none font-black text-[7px] uppercase px-3 py-1", app.status === 'APPROVED' ? "bg-emerald-500" : "bg-blue-500")}>{app.status}</Badge>
                         </div>
                         <div className="flex flex-wrap gap-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                            <span className="text-primary flex items-center gap-1.5"><Target className="h-3 w-3" /> Focus: {app.specialty || 'General'}</span>
                            <span className="flex items-center gap-1.5"><Clock className="h-3 w-3" /> Sent: {formatDate(app.createdAt)}</span>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-4 flex-1">
                      <p className="text-sm text-slate-500 italic leading-relaxed line-clamp-2 border-l-2 border-slate-100 pl-4">
                        "<AutoTranslate>{app.intent}</AutoTranslate>"
                      </p>
                   </div>
                   
                   <div className="flex gap-2">
                      {app.status === 'PENDING' ? (
                        <>
                          <Button 
                            onClick={() => handleApprove(app)} 
                            disabled={processingId === app.id}
                            className="h-12 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px] shadow-lg gap-2"
                          >
                            {processingId === app.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4 text-accent" />}
                            Authorize
                          </Button>
                          <Button variant="ghost" size="icon" className="h-12 w-12 text-red-500 hover:bg-red-50 rounded-xl" onClick={() => handleReject(app)}>
                            <XCircle className="h-5 w-5" />
                          </Button>
                        </>
                      ) : (
                        <div className="h-12 px-6 rounded-xl bg-emerald-50 text-emerald-600 flex items-center gap-2 border border-emerald-100">
                           <CheckCircle2 className="h-4 w-4" />
                           <span className="text-[10px] font-black uppercase">Citizen Logged</span>
                        </div>
                      )}
                   </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
