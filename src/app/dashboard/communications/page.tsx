"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Card, 
  CardContent, 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, 
  UserPlus, 
  MessageSquare, 
  Check, 
  Loader2,
  MoreVertical,
  Signal
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { 
  collection, 
  query, 
  where, 
  doc, 
  setDoc, 
  serverTimestamp, 
  updateDoc
} from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export default function SignalHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("chats");

  // ABSOLUTE ACCESS: Fetch all conversations involving current user.
  const conversationsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, "conversations"),
      where("participantIds", "array-contains", user.uid)
    );
  }, [firestore, user]);

  const { data: rawConversations, isLoading: chatsLoading } = useCollection(conversationsQuery);

  const requestsQuery = useMemoFirebase(() => 
    user?.uid ? query(
      collection(firestore, "friend_requests"),
      where("toUserId", "==", user.uid),
      where("status", "==", "PENDING")
    ) : null,
    [firestore, user]
  );
  const { data: friendRequests } = useCollection(requestsQuery);

  const profilesQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "profiles")) : null, 
    [firestore, user]
  );
  
  const { data: allProfiles } = useCollection(profilesQuery);

  // Tactical in-memory sorting to ensure zero blockage from index requirements.
  const conversations = (rawConversations || []).sort((a, b) => {
    const getTime = (obj: any) => {
      if (!obj) return 0;
      if (obj.toMillis) return obj.toMillis();
      if (obj.seconds) return obj.seconds * 1000;
      const d = new Date(obj);
      return isNaN(d.getTime()) ? 0 : d.getTime();
    };
    return getTime(b.updatedAt) - getTime(a.updatedAt);
  });

  const filteredUsers = (allProfiles || []).filter(p => 
    p.id !== user?.uid && 
    (p.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
     p.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     p.phoneNumber?.includes(searchTerm))
  );

  const handleSendRequest = async (targetUserId: string) => {
    if (!user) return;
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

  const handleAcceptRequest = async (requestId: string, fromUserId: string) => {
    if (!user) return;
    try {
      const convoId = doc(collection(firestore, "conversations")).id;
      await setDoc(doc(firestore, "conversations", convoId), {
        id: convoId,
        participantIds: [user.uid, fromUserId],
        updatedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        lastMessage: "Secure link established."
      });

      await updateDoc(doc(firestore, "friend_requests", requestId), {
        status: "ACCEPTED"
      });
      toast({ title: "Link Established", description: "Coordinates synchronized." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24">
      <header className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Signal className="h-4 w-4" />
            Connect
          </div>
          <h2 className="text-5xl font-black italic uppercase leading-[0.9]">Connect</h2>
        </div>
        
        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan Citizen ID or Name..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-slate-50 pl-12 text-sm focus-visible:ring-primary shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8">
        <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full flex">
          <TabsTrigger value="chats" className="flex-1 rounded-xl font-black uppercase italic text-[10px] data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
            Chats
          </TabsTrigger>
          <TabsTrigger value="requests" className="flex-1 rounded-xl font-black uppercase italic text-[10px] data-[state=active]:bg-accent data-[state=active]:text-accent-foreground relative">
            Requests {friendRequests && friendRequests.length > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full text-[8px] flex items-center justify-center text-white font-bold">{friendRequests.length}</span>}
          </TabsTrigger>
          <TabsTrigger value="search" className="flex-1 rounded-xl font-black uppercase italic text-[10px] data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
            Search
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chats" className="animate-fade-in">
          {chatsLoading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Syncing...</p>
            </div>
          ) : (conversations && conversations.length > 0) ? (
            <div className="space-y-4">
              {conversations.map((convo) => {
                const friendId = convo.participantIds?.find((id: string) => id !== user?.uid);
                const friendProfile = allProfiles?.find(p => p.id === friendId);
                
                return (
                  <Card 
                    key={convo.id} 
                    className="rounded-[2.5rem] border-none shadow-sm hover:bg-slate-50 transition-all cursor-pointer group bg-white border border-slate-100"
                    onClick={() => router.push(`/dashboard/communications/chat/${convo.id}`)}
                  >
                    <CardContent className="p-6 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12 ring-2 ring-slate-100">
                          <AvatarImage src={friendProfile?.photoURL} />
                          <AvatarFallback className="bg-primary text-white font-black text-xs">{friendProfile?.fullName?.[0] || '?'}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="text-sm font-black uppercase italic group-hover:text-primary transition-colors leading-none">
                            {friendProfile?.fullName || "Citizen"}
                          </h4>
                          <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-1">Sector {friendProfile?.city || "Global"}</p>
                        </div>
                      </div>
                      <MoreVertical className="h-4 w-4 text-slate-300" />
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
              <MessageSquare className="h-10 w-10 mx-auto text-slate-200 mb-4" />
              <h3 className="text-lg font-black uppercase italic text-slate-300">Connect Clear</h3>
            </div>
          )}
        </TabsContent>

        <TabsContent value="requests" className="animate-fade-in space-y-4">
          {friendRequests && friendRequests.length > 0 ? friendRequests.map((req) => {
            const sender = allProfiles?.find(p => p.id === req.fromUserId);
            return (
              <Card key={req.id} className="rounded-[2rem] border-none shadow-md bg-white p-6 border border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12 shadow-md">
                      <AvatarImage src={sender?.photoURL} />
                      <AvatarFallback className="bg-primary text-white font-black">{sender?.fullName?.[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-black uppercase italic text-sm">{sender?.fullName || "Recruit"}</h4>
                      <p className="text-[8px] text-slate-400 font-black uppercase mt-1">Tactical Sync request</p>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    className="h-10 rounded-xl bg-primary text-white font-black uppercase text-[9px]"
                    onClick={() => handleAcceptRequest(req.id, req.fromUserId)}
                  >
                    <Check className="h-4 w-4 mr-2" /> Accept
                  </Button>
                </div>
              </Card>
            );
          }) : (
            <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
              <Signal className="h-10 w-10 mx-auto text-slate-200 mb-4" />
              <h3 className="text-lg font-black uppercase italic text-slate-300">No Pending Signals</h3>
            </div>
          )}
        </TabsContent>

        <TabsContent value="search" className="animate-fade-in">
          <div className="grid grid-cols-1 gap-6">
            {filteredUsers.map((profile) => (
              <Card key={profile.id} className="group rounded-[2.5rem] border-none shadow-xl bg-[#0b0e14] text-white overflow-hidden flex flex-col">
                <div className="aspect-square relative flex-1">
                  <img src={profile.photoURL || `https://picsum.photos/seed/${profile.id}/800/800`} className="w-full h-full object-cover opacity-60" alt={profile.fullName} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <h4 className="text-2xl font-black italic uppercase leading-none">{profile.fullName}</h4>
                    <p className="text-primary font-bold uppercase text-[8px] tracking-[0.2em] mt-2">{profile.tribe} Sector • Hub {profile.hubId || "Global"}</p>
                  </div>
                </div>
                <div className="p-6 pt-0">
                  <Button 
                    onClick={() => handleSendRequest(profile.id)}
                    className="w-full h-12 bg-white text-black font-black uppercase rounded-full tracking-widest text-[9px] shadow-xl"
                  >
                    <UserPlus className="h-4 w-4 mr-2" />
                    Request Link
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
