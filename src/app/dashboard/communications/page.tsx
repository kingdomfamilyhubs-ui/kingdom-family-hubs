
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Card, 
  CardContent, 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  UserPlus, 
  MessageSquare, 
  Check, 
  Loader2,
  MoreHorizontal,
  Signal,
  Trash2,
  AlertCircle,
  XCircle,
  ShieldCheck
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { 
  collection, 
  query, 
  where, 
  doc, 
  setDoc, 
  serverTimestamp, 
  updateDoc,
  deleteDoc,
  getDocs
} from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { SmartAvatar } from "@/components/smart-avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { getConversationId } from "@/lib/chat";
import { toggleFollow } from "@/lib/social";

export default function SignalHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("chats");
  const [terminatingConvo, setTerminatingConvo] = useState<any>(null);

  // ABSOLUTE ACCESS: Fetch all conversations involving current user.
  const conversationsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, "conversations"),
      where("participantIds", "array-contains", user.uid)
    );
  }, [firestore, user]);

  const { data: rawConversations, isLoading: chatsLoading } = useCollection(conversationsQuery);

  const requestsQuery = useMemoFirebase(() => 
    (user?.uid && firestore) ? query(
      collection(firestore, "friend_requests"),
      where("toUserId", "==", user.uid),
      where("status", "==", "PENDING")
    ) : null,
    [firestore, user]
  );
  const { data: friendRequests } = useCollection(requestsQuery);

  const profilesQuery = useMemoFirebase(() => 
    (user && firestore) ? query(collection(firestore, "profiles")) : null, 
    [firestore, user]
  );
  
  const { data: allProfiles } = useCollection(profilesQuery);

  const followingQuery = useMemoFirebase(() => 
    (user && firestore) ? query(collection(firestore, "users", user.uid, "following")) : null,
    [firestore, user]
  );
  const { data: followingList } = useCollection(followingQuery);
  const followingIds = new Set((followingList || []).map(f => f.id));

  // Tactical in-memory sorting to ensure zero blockage from index requirements.
  const conversations = React.useMemo(() => {
    return (rawConversations || []).sort((a, b) => {
      const getTime = (obj: any) => {
        if (!obj) return 0;
        if (obj.toMillis) return obj.toMillis();
        if (obj.seconds) return obj.seconds * 1000;
        const d = new Date(obj);
        return isNaN(d.getTime()) ? 0 : d.getTime();
      };
      return getTime(b.updatedAt) - getTime(a.updatedAt);
    });
  }, [rawConversations]);

  const unreadConversations = React.useMemo(() => {
    if (!user) return [];
    return conversations.filter(convo => {
      const myLastRead = convo.lastRead?.[user.uid]?.toMillis ? convo.lastRead[user.uid].toMillis() : 0;
      const lastUpdated = convo.updatedAt?.toMillis ? convo.updatedAt.toMillis() : 0;
      return lastUpdated > myLastRead;
    });
  }, [conversations, user]);

  const filteredUsers = (allProfiles || []).filter(p => 
    p.id !== user?.uid && 
    ((p.fullName || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
     (p.email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
     (p.phoneNumber || "").includes(searchTerm))
  );

  const handleSendRequest = async (targetUserId: string) => {
    if (!user || !firestore) return;
    try {
      const requestId = `${user.uid}_${targetUserId}`;
      await setDoc(doc(firestore, "friend_requests", requestId), {
        fromUserId: user.uid,
        toUserId: targetUserId,
        status: "PENDING",
        createdAt: serverTimestamp()
      }, { merge: true });
      toast({ title: "Signal Dispatched", description: "Link request sent." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  const handleToggleFollow = async (targetId: string, isFollowing: boolean) => {
    if (!user || !firestore) return;
    try {
      await toggleFollow(firestore, user.uid, targetId, isFollowing);
      toast({ title: isFollowing ? "Signal Rescinded" : "Mantle Aligned" });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Error" });
    }
  };

  const handleAcceptRequest = async (requestId: string, fromUserId: string) => {
    if (!user || !firestore) return;
    try {
      const convoId = getConversationId(user.uid, fromUserId);
      await setDoc(doc(firestore, "conversations", convoId), {
        id: convoId,
        participantIds: [user.uid, fromUserId],
        updatedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        lastMessage: "Secure link established.",
        lastRead: { [user.uid]: serverTimestamp(), [fromUserId]: serverTimestamp() }
      }, { merge: true });

      await updateDoc(doc(firestore, "friend_requests", requestId), {
        status: "ACCEPTED"
      });
      toast({ title: "Link Established", description: "Coordinates synchronized." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  const handleTerminateLink = async () => {
    if (!user || !terminatingConvo || !firestore) return;
    try {
      const friendId = terminatingConvo.participantIds.find((id: string) => id !== user.uid);
      
      // 1. Terminate Conversation Signal
      await deleteDoc(doc(firestore, "conversations", terminatingConvo.id));
      
      // 2. Clear associated friend requests to reset synchronization state
      const q1 = query(collection(firestore, "friend_requests"), where("fromUserId", "==", user.uid), where("toUserId", "==", friendId));
      const q2 = query(collection(firestore, "friend_requests"), where("fromUserId", "==", friendId), where("toUserId", "==", user.uid));
      
      const [snap1, snap2] = await Promise.all([getDocs(q1), getDocs(q2)]);
      const deletePromises = [...snap1.docs, ...snap2.docs].map(d => deleteDoc(d.ref));
      await Promise.all(deletePromises);

      toast({ title: "Link Terminated", description: "Secure coordinate removed from grid." });
      setTerminatingConvo(null);
    } catch (e: any) {
      toast({ variant: "destructive", title: "Termination Failed", description: "Protocol interference detected." });
    }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Signal className="h-4 w-4" />
            Connect Hub
          </div>
          <h2 className="text-4xl md:text-5xl font-black italic uppercase leading-tight text-slate-900">Signals</h2>
        </div>
        
        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan Citizen ID or Name..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white pl-12 text-sm focus-visible:ring-primary shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8">
        <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full flex">
          <TabsTrigger value="chats" className="flex-1 rounded-xl font-black uppercase italic text-[10px] data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white relative">
            Direct Links
            {unreadConversations.length > 0 && (
              <span className="absolute -top-1 -right-1 h-4 w-4 bg-primary rounded-full text-[8px] flex items-center justify-center text-white font-bold animate-in zoom-in">{unreadConversations.length}</span>
            )}
          </TabsTrigger>
          <TabsTrigger value="requests" className="flex-1 rounded-xl font-black uppercase italic text-[10px] data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white relative">
            Pending {friendRequests && friendRequests.length > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-600 rounded-full text-[8px] flex items-center justify-center text-white font-bold">{friendRequests.length}</span>}
          </TabsTrigger>
          <TabsTrigger value="search" className="flex-1 rounded-xl font-black uppercase italic text-[10px] data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white">
            Discovery
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chats" className="animate-fade-in">
          {chatsLoading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary opacity-30" />
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Syncing grid...</p>
            </div>
          ) : (conversations && conversations.length > 0) ? (
            <div className="space-y-3">
              {conversations.map((convo) => {
                const friendId = convo.participantIds?.find((id: string) => id !== user?.uid);
                const friendProfile = allProfiles?.find(p => p.id === friendId);
                
                const myLastRead = convo.lastRead?.[user?.uid || '']?.toMillis ? convo.lastRead[user?.uid || ''].toMillis() : 0;
                const lastUpdated = convo.updatedAt?.toMillis ? convo.updatedAt.toMillis() : 0;
                const isUnread = lastUpdated > myLastRead;

                return (
                  <Card 
                    key={convo.id} 
                    className={cn(
                      "rounded-[2rem] border-none shadow-sm hover:bg-slate-50 transition-all cursor-pointer group bg-white border border-slate-100 overflow-hidden",
                      isUnread && "ring-2 ring-primary/10 bg-primary/[0.01]"
                    )}
                  >
                    <CardContent className="p-4 md:p-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 flex-1 min-w-0" onClick={() => router.push(`/dashboard/communications/chat/${convo.id}`)}>
                        <div className="relative shrink-0">
                          <SmartAvatar src={friendProfile?.photoURL} fallback={friendProfile?.fullName?.[0]} className="h-11 w-11 md:h-12 md:w-12 ring-2 ring-primary/5 shrink-0" />
                          {isUnread && <div className="absolute -top-1 -right-1 h-4 w-4 bg-primary rounded-full border-2 border-white animate-pulse" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className={cn(
                            "text-sm uppercase italic group-hover:text-primary transition-colors leading-none truncate",
                            isUnread ? "font-black" : "font-bold"
                          )}>
                            {friendProfile?.fullName || "Citizen"}
                          </h4>
                          <p className={cn(
                            "text-[9px] font-bold uppercase tracking-widest mt-1.5 truncate",
                            isUnread ? "text-primary" : "text-slate-400"
                          )}>
                            {convo.lastMessage || `Sector: ${friendProfile?.city || "Global"}`}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {isUnread && <Badge className="bg-primary text-white text-[7px] font-black uppercase px-2 py-0.5 rounded-full shrink-0">NEW</Badge>}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-slate-100 text-slate-300 shrink-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 bg-[#0b0e14] text-white border-white/10 shadow-2xl">
                            <DropdownMenuItem 
                              onClick={() => router.push(`/dashboard/communications/chat/${convo.id}`)}
                              className="rounded-xl h-12 font-bold text-xs gap-3 px-4 focus:bg-white/5 cursor-pointer uppercase italic"
                            >
                              <MessageSquare className="h-4 w-4 text-primary" /> Open Signal
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => setTerminatingConvo(convo)}
                              className="text-red-500 focus:bg-red-500/10 cursor-pointer rounded-xl h-12 font-bold text-xs gap-3 px-4 uppercase italic"
                            >
                              <XCircle className="h-4 w-4" /> Terminate Link
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100">
              <MessageSquare className="h-10 w-10 mx-auto text-slate-200 mb-4" />
              <h3 className="text-lg font-black uppercase italic text-slate-300">Connect Clear</h3>
              <p className="text-[10px] font-black uppercase text-slate-400 mt-2">Find citizens to establish links.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="requests" className="animate-fade-in space-y-4">
          {friendRequests && friendRequests.length > 0 ? friendRequests.map((req) => {
            const sender = allProfiles?.find(p => p.id === req.fromUserId);
            return (
              <Card key={req.id} className="rounded-[2.5rem] border-none shadow-md bg-white p-6 border border-slate-100">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <SmartAvatar src={sender?.photoURL} fallback={sender?.fullName?.[0]} className="h-12 w-12 ring-2 ring-primary/5 shrink-0" />
                    <div className="min-w-0">
                      <h4 className="font-bold uppercase italic text-sm text-slate-900 truncate">{sender?.fullName || "Recruit"}</h4>
                      <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-1">Synchronization requested</p>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    className="h-10 rounded-xl bg-primary text-white font-black uppercase text-[9px] px-6 shadow-lg shrink-0"
                    onClick={() => handleAcceptRequest(req.id, req.fromUserId)}
                  >
                    <Check className="h-4 w-4 mr-2" /> Accept
                  </Button>
                </div>
              </Card>
            );
          }) : (
            <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100">
              <Signal className="h-10 w-10 mx-auto text-slate-200 mb-4" />
              <h3 className="text-lg font-black uppercase italic text-slate-300">No Pending Signals</h3>
            </div>
          )}
        </TabsContent>

        <TabsContent value="search" className="animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredUsers.map((profile) => (
              <Card key={profile.id} className="group rounded-[2.5rem] border-none shadow-xl bg-[#0b0e14] text-white overflow-hidden flex flex-col relative transition-all hover:scale-[1.02]">
                <div className="aspect-video relative overflow-hidden">
                  <img src={profile.photoURL || `https://picsum.photos/seed/${profile.id}/800/800`} className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" alt={profile.fullName} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <h4 className="text-xl font-bold italic uppercase leading-none truncate">{profile.fullName}</h4>
                    <p className="text-primary font-bold uppercase text-[8px] tracking-[0.2em] mt-2">{profile.tribe || 'All'} Tribe • Sector {profile.city || "Global"}</p>
                  </div>
                </div>
                <div className="p-6 space-y-3">
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => handleToggleFollow(profile.id, followingIds.has(profile.id))}
                      className={cn(
                        "flex-1 h-12 rounded-xl font-black uppercase text-[9px] shadow-xl transition-all",
                        followingIds.has(profile.id) ? "bg-slate-100 text-slate-900" : "bg-primary text-white"
                      )}
                    >
                      {followingIds.has(profile.id) ? <ShieldCheck className="h-4 w-4 mr-2" /> : <UserPlus className="h-4 w-4 mr-2" />}
                      {followingIds.has(profile.id) ? "Following" : "Follow"}
                    </Button>
                    <Button 
                      onClick={() => handleSendRequest(profile.id)}
                      variant="outline"
                      className="flex-1 h-12 bg-white text-black font-black uppercase rounded-xl tracking-widest text-[9px] shadow-xl hover:bg-primary hover:text-white transition-all"
                    >
                      <Signal className="h-4 w-4 mr-2" />
                      Connect
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!terminatingConvo} onOpenChange={(v) => !v && setTerminatingConvo(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10 shadow-2xl">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-600/10 flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
            <AlertDialogTitle className="text-2xl font-black uppercase italic text-center">Terminate Link?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-center pt-4 italic">
              "This action will permanently remove this communication signal from the grid. You will need to re-request synchronization to connect again."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-8 flex gap-4">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1 h-12 text-[10px] font-black uppercase">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleTerminateLink} className="bg-red-600 hover:bg-red-700 text-white rounded-full flex-1 h-12 text-[10px] font-black uppercase">Terminate</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
