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

const ADMIN_EMAIL = "kingdomfamilyhubs@gmail.com";

export default function SignalHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("chats");

  const isAdmin = user?.email === ADMIN_EMAIL;

  // Unrestricted access for coordination
  const conversationsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, "conversations"),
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
    try {
      const requestId = `${user?.uid}_${targetUserId}`;
      await setDoc(doc(firestore, "friend_requests", requestId), {
        fromUserId: user?.uid,
        toUserId: targetUserId,
        status: "PENDING",
        createdAt: serverTimestamp()
      });
      toast({ title: "Signal Dispatched", description: "Friend request sent to citizen." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  const handleAcceptRequest = async (requestId: string, fromUserId: string) => {
    try {
      const friendshipId = [user?.uid, fromUserId].sort().join("_");
      await setDoc(doc(firestore, "friendships", friendshipId), {
        userIds: [user?.uid, fromUserId],
        createdAt: serverTimestamp()
      });
      await updateDoc(doc(firestore, "friend_requests", requestId), {
        status: "ACCEPTED"
      });
      toast({ title: "Link Established", description: "Communication coordinates synchronized." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  const startConversation = async (friendId: string) => {
    try {
      const convoId = [user?.uid, friendId].sort().join("_");
      const convoRef = doc(firestore, "conversations", convoId);
      await setDoc(convoRef, {
        participantIds: [user?.uid, friendId],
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
        <p className="text-muted-foreground text-sm font-medium">Encrypted citizen engagement terminal for tactical coordination.</p>
        
        <div className="relative group pt-4">
          <Search className="absolute left-5 top-[calc(50%+8px)] -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan Citizen ID..." 
            className="pl-12 h-14 rounded-2xl border-none ring-1 ring-slate-200 focus-visible:ring-primary shadow-sm text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8">
        <TabsList className="bg-slate-100 p-1 rounded-[1.5rem] h-14 w-full flex">
          <TabsTrigger value="chats" className="flex-1 rounded-2xl font-black uppercase italic tracking-widest text-[10px] data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
            Chats
          </TabsTrigger>
          <TabsTrigger value="requests" className="flex-1 rounded-2xl font-black uppercase italic tracking-widest text-[10px] data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm relative">
            Requests {friendRequests && friendRequests.length > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full text-[8px] flex items-center justify-center text-white font-bold">{friendRequests.length}</span>}
          </TabsTrigger>
          <TabsTrigger value="friends" className="flex-1 rounded-2xl font-black uppercase italic tracking-widest text-[10px] data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
            Grid
          </TabsTrigger>
          <TabsTrigger value="search" className="flex-1 rounded-2xl font-black uppercase italic tracking-widest text-[10px] data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
            Recruit
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chats" className="animate-fade-in">
          {chatsLoading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Scanning Signal...</p>
            </div>
          ) : (conversations && conversations.length > 0) ? (
            <div className="space-y-4">
              {conversations.map((convo) => {
                const pIds = Array.isArray(convo.participantIds) ? convo.participantIds : [];
                const friendId = pIds.find((id: string) => id !== user?.uid);
                const friendProfile = Array.isArray(allProfiles) ? allProfiles.find(p => p.id === friendId) : null;
                
                return (
                  <Card 
                    key={convo.id} 
                    className="rounded-[2.5rem] border-none shadow-sm hover:bg-slate-50 transition-all cursor-pointer group overflow-hidden bg-white"
                    onClick={() => router.push(`/dashboard/communications/chat/${convo.id}`)}
                  >
                    <CardContent className="p-6 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <Avatar className="h-14 w-14 ring-2 ring-slate-50 shadow-md">
                            <AvatarImage src={friendProfile?.photoURL} />
                            <AvatarFallback className="bg-primary text-white font-black text-xs">{friendProfile?.fullName?.[0] || '?'}</AvatarFallback>
                          </Avatar>
                          <div className="absolute bottom-0 right-0 h-4 w-4 bg-emerald-500 rounded-full border-2 border-white shadow-sm" />
                        </div>
                        <div className="space-y-0.5">
                          <h4 className="text-lg font-black uppercase italic leading-none group-hover:text-primary transition-colors">
                            {friendProfile?.fullName || "Encrypted Citizen"}
                          </h4>
                          <p className="text-slate-400 font-bold uppercase text-[8px] tracking-widest flex items-center gap-1 mt-1">
                            Sector {friendProfile?.hubId || "Global"}
                          </p>
                          <p className="text-slate-500 font-medium line-clamp-1 mt-1.5 text-xs italic">{convo.lastMessage || "Establish connection..."}</p>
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
              <MessageSquare className="h-12 w-12 mx-auto text-slate-200 mb-4" />
              <h3 className="text-xl font-black uppercase italic text-slate-300 tracking-tighter">Signal Clear</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">No active tactical links found.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="requests" className="animate-fade-in space-y-4">
          {friendRequests && friendRequests.length > 0 ? friendRequests.map((req) => {
            const sender = allProfiles?.find(p => p.id === req.fromUserId);
            return (
              <Card key={req.id} className="rounded-[2rem] border-none shadow-md bg-white overflow-hidden p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-14 w-14 shadow-lg ring-2 ring-primary/5">
                      <AvatarImage src={sender?.photoURL} />
                      <AvatarFallback className="bg-primary text-white font-black">{sender?.fullName?.[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-black uppercase italic text-lg leading-none">{sender?.fullName || "Recruit"}</h4>
                      <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mt-1">Requesting tactical sync</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      className="h-11 rounded-2xl bg-primary text-white shadow-lg"
                      onClick={() => handleAcceptRequest(req.id, req.fromUserId)}
                    >
                      <Check className="h-4 w-4 mr-2" /> Accept
                    </Button>
                    <Button size="sm" variant="ghost" className="h-11 rounded-2xl text-red-500 hover:bg-red-50 transition-colors">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          }) : (
            <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
              <Signal className="h-12 w-12 mx-auto text-slate-200 mb-4" />
              <h3 className="text-xl font-black uppercase italic text-slate-300">No Pending Signals</h3>
            </div>
          )}
        </TabsContent>

        <TabsContent value="friends" className="animate-fade-in space-y-8">
          <div className="grid grid-cols-1 gap-4">
            {Array.isArray(friendships) && friendships.length > 0 ? friendships.map((fs) => {
              const pIds = Array.isArray(fs.userIds) ? fs.userIds : [];
              const friendId = pIds.find((id: string) => id !== user?.uid);
              const friend = Array.isArray(allProfiles) ? allProfiles.find(p => p.id === friendId) : null;
              if (!friend) return null;

              return (
                <Card key={fs.id} className="group rounded-[2rem] border-none shadow-sm bg-white overflow-hidden hover:shadow-lg transition-all">
                  <CardContent className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-14 w-14 ring-2 ring-primary/5">
                        <AvatarImage src={friend.photoURL} />
                        <AvatarFallback className="bg-primary text-white font-black text-xs">{friend.fullName?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="space-y-0.5">
                        <h4 className="text-lg font-black uppercase italic leading-none">{friend.fullName}</h4>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">{friend.tribe} Alignment</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => startConversation(friend.id)} size="sm" className="h-12 w-12 p-0 rounded-2xl bg-slate-900 shadow-xl"><MessageSquare className="h-5 w-5" /></Button>
                      <Button onClick={() => router.push(`/dashboard/communications/call/new?to=${friend.id}&type=video`)} size="sm" variant="outline" className="h-12 w-12 p-0 rounded-2xl border-slate-200"><Video className="h-5 w-5" /></Button>
                    </div>
                  </CardContent>
                </Card>
              );
            }) : (
              <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                <Users className="h-12 w-12 mx-auto text-slate-200 mb-4" />
                <h3 className="text-xl font-black uppercase italic text-slate-300">Grid Unpopulated</h3>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="search" className="animate-fade-in">
          <div className="grid grid-cols-1 gap-6">
            {filteredUsers.map((profile) => (
              <Card key={profile.id} className="group rounded-[3rem] border-none shadow-xl bg-[#0b0e14] text-white overflow-hidden">
                <div className="aspect-[4/3] relative">
                  <img src={profile.photoURL || `https://picsum.photos/seed/${profile.id}/800/600`} className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-700" alt={profile.fullName} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] to-transparent" />
                  <div className="absolute top-6 right-6"><Badge className="bg-primary text-white border-none text-[9px] font-black uppercase px-3 py-1 tracking-widest">CITIZEN</Badge></div>
                </div>
                <CardHeader className="p-8">
                  <CardTitle className="text-3xl font-black italic uppercase leading-none">{profile.fullName}</CardTitle>
                  <CardDescription className="text-slate-400 font-bold uppercase text-[9px] tracking-widest mt-2">{profile.tribe} Sector • Hub {profile.hubId || "Global"}</CardDescription>
                </CardHeader>
                <CardFooter className="px-8 pb-8 pt-0">
                  <Button 
                    onClick={() => handleSendRequest(profile.id)}
                    className="w-full h-14 bg-white text-black font-black uppercase rounded-full tracking-widest text-[10px] shadow-2xl"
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