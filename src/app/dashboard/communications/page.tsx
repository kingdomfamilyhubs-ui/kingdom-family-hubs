"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription,
  CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, 
  UserPlus, 
  MessageSquare, 
  Phone, 
  Video, 
  Check, 
  X, 
  ShieldCheck, 
  Users, 
  Loader2,
  Clock,
  MoreVertical,
  Signal,
  CheckCircle2,
  Lock
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { 
  collection, 
  query, 
  where, 
  doc, 
  setDoc, 
  serverTimestamp, 
  orderBy, 
  collectionGroup,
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

  // Unrestricted access for coordination
  const conversationsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, "conversations"),
      where("participantIds", "array-contains", user.uid),
      orderBy("updatedAt", "desc")
    );
  }, [firestore, user]);

  const { data: conversations, isLoading: chatsLoading } = useCollection(conversationsQuery);

  const requestsQuery = useMemoFirebase(() => 
    user?.uid ? query(
      collection(firestore, "friend_requests"),
      where("toUserId", "==", user.uid),
      where("status", "==", "PENDING")
    ) : null,
    [firestore, user]
  );
  const { data: friendRequests } = useCollection(requestsQuery);

  const friendshipsQuery = useMemoFirebase(() => 
    user?.uid ? query(
      collection(firestore, "friendships"),
      where("userIds", "array-contains", user.uid)
    ) : null,
    [firestore, user]
  );
  const { data: friendships } = useCollection(friendshipsQuery);

  const searchUsersQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collectionGroup(firestore, "profile"));
  }, [firestore, user]);
  
  const { data: allProfiles } = useCollection(searchUsersQuery);

  const filteredUsers = (allProfiles || []).filter(p => 
    p.id !== user?.uid && 
    (p.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
     p.email?.toLowerCase().includes(searchTerm.toLowerCase()))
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
      const friendshipId = [user.uid, fromUserId].sort().join("_");
      await setDoc(doc(firestore, "friendships", friendshipId), {
        userIds: [user.uid, fromUserId],
        createdAt: serverTimestamp()
      }, { merge: true });
      await updateDoc(doc(firestore, "friend_requests", requestId), {
        status: "ACCEPTED"
      });
      toast({ title: "Link Established", description: "Coordinates synchronized." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  const startConversation = async (friendId: string) => {
    if (!user) return;
    try {
      const convoId = [user.uid, friendId].sort().join("_");
      const convoRef = doc(firestore, "conversations", convoId);
      await setDoc(convoRef, {
        participantIds: [user.uid, friendId],
        updatedAt: serverTimestamp()
      }, { merge: true });
      router.push(`/dashboard/communications/chat/${convoId}`);
    } catch (e: any) {
      toast({ variant: "destructive", title: "Link Failure", description: e.message });
    }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24">
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-[10px]">
          <Signal className="h-4 w-4" />
          Encryption Active
        </div>
        <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none">Signal Hub</h2>
        <p className="text-muted-foreground text-xs font-medium">Encrypted coordination terminal for verified citizens.</p>
        
        <div className="relative group pt-4">
          <Search className="absolute left-5 top-[calc(50%+8px)] -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan Citizen ID..." 
            className="pl-12 h-14 rounded-2xl border-none ring-1 ring-slate-200 focus-visible:ring-primary shadow-sm text-sm bg-white/50 backdrop-blur-md"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8">
        <TabsList className="bg-slate-100 p-1 rounded-[1.5rem] h-14 w-full flex">
          <TabsTrigger value="chats" className="flex-1 rounded-2xl font-black uppercase italic tracking-widest text-[10px] data-[state=active]:bg-white data-[state=active]:text-primary">
            Chats
          </TabsTrigger>
          <TabsTrigger value="requests" className="flex-1 rounded-2xl font-black uppercase italic tracking-widest text-[10px] data-[state=active]:bg-white data-[state=active]:text-primary relative">
            Requests {friendRequests && friendRequests.length > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full text-[8px] flex items-center justify-center text-white font-bold">{friendRequests.length}</span>}
          </TabsTrigger>
          <TabsTrigger value="friends" className="flex-1 rounded-2xl font-black uppercase italic tracking-widest text-[10px] data-[state=active]:bg-white data-[state=active]:text-primary">
            Grid
          </TabsTrigger>
          <TabsTrigger value="search" className="flex-1 rounded-2xl font-black uppercase italic tracking-widest text-[10px] data-[state=active]:bg-white data-[state=active]:text-primary">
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
                    className="rounded-[2.5rem] border-none shadow-sm hover:bg-slate-50 transition-all cursor-pointer group bg-white"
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
                            {friendProfile?.fullName || "Encrypted Citizen"}
                          </h4>
                          <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-1">Sector {friendProfile?.hubId || "Global"}</p>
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
              <h3 className="text-lg font-black uppercase italic text-slate-300">Signal Clear</h3>
            </div>
          )}
        </TabsContent>

        <TabsContent value="requests" className="animate-fade-in space-y-4">
          {friendRequests && friendRequests.length > 0 ? friendRequests.map((req) => {
            const sender = allProfiles?.find(p => p.id === req.fromUserId);
            return (
              <Card key={req.id} className="rounded-[2rem] border-none shadow-md bg-white p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12 shadow-md">
                      <AvatarImage src={sender?.photoURL} />
                      <AvatarFallback className="bg-primary text-white font-black">{sender?.fullName?.[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-black uppercase italic text-sm">{sender?.fullName || "Recruit"}</h4>
                      <p className="text-[8px] text-slate-400 font-black uppercase mt-1">Tactical Sync Request</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      className="h-10 rounded-xl bg-primary text-white"
                      onClick={() => handleAcceptRequest(req.id, req.fromUserId)}
                    >
                      <Check className="h-4 w-4 mr-2" /> Accept
                    </Button>
                  </div>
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

        <TabsContent value="friends" className="animate-fade-in space-y-4">
          {friendships && friendships.length > 0 ? friendships.map((fs) => {
            const friendId = fs.userIds?.find((id: string) => id !== user?.uid);
            const friend = allProfiles?.find(p => p.id === friendId);
            if (!friend) return null;

            return (
              <Card key={fs.id} className="rounded-[2rem] border-none shadow-sm bg-white p-6 hover:shadow-lg transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12 ring-2 ring-primary/5">
                      <AvatarImage src={friend.photoURL} />
                      <AvatarFallback className="bg-primary text-white font-black text-xs">{friend.fullName?.[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="text-sm font-black uppercase italic leading-none">{friend.fullName}</h4>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">{friend.tribe} Tribe</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => startConversation(friend.id)} size="icon" className="h-10 w-10 rounded-xl bg-slate-900"><MessageSquare className="h-4 w-4" /></Button>
                  </div>
                </div>
              </Card>
            );
          }) : (
            <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
              <Users className="h-10 w-10 mx-auto text-slate-200 mb-4" />
              <h3 className="text-lg font-black uppercase italic text-slate-300">Grid Unpopulated</h3>
            </div>
          )}
        </TabsContent>

        <TabsContent value="search" className="animate-fade-in">
          <div className="grid grid-cols-1 gap-6">
            {filteredUsers.map((profile) => (
              <Card key={profile.id} className="group rounded-[2.5rem] border-none shadow-xl bg-[#0b0e14] text-white overflow-hidden">
                <div className="aspect-[4/3] relative">
                  <img src={profile.photoURL || `https://picsum.photos/seed/${profile.id}/800/600`} className="w-full h-full object-cover opacity-60" alt={profile.fullName} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] to-transparent" />
                </div>
                <CardHeader className="p-6">
                  <CardTitle className="text-xl font-black italic uppercase leading-none">{profile.fullName}</CardTitle>
                  <CardDescription className="text-slate-400 font-bold uppercase text-[8px] tracking-widest mt-2">{profile.tribe} Sector • Hub {profile.hubId || "Global"}</CardDescription>
                </CardHeader>
                <CardFooter className="px-6 pb-6 pt-0">
                  <Button 
                    onClick={() => handleSendRequest(profile.id)}
                    className="w-full h-12 bg-white text-black font-black uppercase rounded-full tracking-widest text-[9px] shadow-xl"
                  >
                    <UserPlus className="h-4 w-4 mr-2" />
                    Request Tactical Link
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
